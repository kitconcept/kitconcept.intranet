"""Turn content events into notifications for the content's authors."""

from .storage import add_notification
from .storage import touch
from .storage import touch_item
from .switch import notifications_active
from Acquisition import aq_base
from plone import api
from plone.uuid.interfaces import IUUID
from zope.container.interfaces import IContainerModifiedEvent
from zope.lifecycleevent.interfaces import IObjectAddedEvent
from zope.lifecycleevent.interfaces import IObjectRemovedEvent

import logging


logger = logging.getLogger(__name__)


def _actor() -> str | None:
    if api.user.is_anonymous():
        return None
    return api.user.get_current().getId()


def _authors(obj) -> list[str]:
    list_creators = getattr(aq_base(obj), "listCreators", None)
    return list(obj.listCreators()) if list_creators is not None else []


def _touch_authors(obj, forget: bool = False) -> None:
    """Invalidate the cached notification lists that show the item.

    That is its authors, and everyone else who got a notification about it,
    such as reviewers, Content Owners and feedback recipients.
    """
    if not notifications_active():
        return
    authors = _authors(obj)
    for userid in authors:
        try:
            touch(userid)
        except Exception:
            logger.exception("Could not update notifications of %s", userid)
    _touch_recipients(obj, authors, forget)


def _touch_recipients(obj, authors, forget: bool = False) -> None:
    """Touch the item's notification recipients who aren't its authors."""
    try:
        touch_item(IUUID(obj, None), exclude=authors, forget=forget)
    except Exception:
        logger.exception("Could not update notifications about %r", obj)


def notify_authors(obj, type_: str, extra: dict | None = None) -> None:
    """Add a notification of ``type_`` about ``obj`` for each of its authors.

    Does nothing while the notification center is off or paused.
    """
    if not notifications_active():
        return
    actor = _actor()
    authors = _authors(obj)
    for userid in authors:
        try:
            if not actor or add_notification(userid, type_, actor, obj, extra) is None:
                # No notification (own action, opted out, anonymous), but the
                # item's title or state may have changed in their list.
                touch(userid)
        except Exception:
            # A notification must never break saving content.
            logger.exception("Could not store notification for %s", userid)
    # Others with notifications about the item see its new title or state.
    _touch_recipients(obj, authors)


def notify_users(
    obj, userids, type_: str, extra: dict | None = None, system: bool = False
) -> None:
    """Add a notification of ``type_`` about ``obj`` for each of ``userids``.

    The current user is the actor, None when anonymous. With ``system``, the
    notification has no actor, as for the reminders of a scheduled job.
    Does nothing while the notification center is off or paused.
    """
    if not notifications_active():
        return
    actor = None if system else _actor()
    for userid in dict.fromkeys(userids):
        try:
            add_notification(userid, type_, actor, obj, extra)
        except Exception:
            # A notification must never break the action that triggered it.
            logger.exception("Could not store notification for %s", userid)


def modified(obj, event) -> None:
    if IContainerModifiedEvent.providedBy(event):
        # A child was added or removed: not an edit of this item.
        return
    notify_authors(obj, "modified")


def moved(obj, event) -> None:
    """Moved, renamed or deleted: the URL or visibility in lists changed."""
    if IObjectAddedEvent.providedBy(event):
        # Newly created: nobody has notifications about it yet.
        return
    # Deleted: nothing can be notified about it anymore.
    _touch_authors(obj, forget=IObjectRemovedEvent.providedBy(event))


def transitioned(obj, event) -> None:
    if event.transition is None:
        # Initial state on creation, no real transition.
        return
    notify_authors(
        obj,
        "transition",
        {
            "transition": event.transition.id,
            "review_state": event.new_state.id,
            "review_state_title": event.new_state.title or event.new_state.id,
        },
    )
