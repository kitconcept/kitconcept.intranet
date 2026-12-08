"""Who is accountable for a content item, as user IDs, from its CLM fields.

The CLM fields (Authors, Content Owner, Feedback to) store the UIDs of Person
items. A person can be notified only if their Person item is linked to a
Plone user (``IPloneUser``); people without a login are left out.
"""

from collective.person.behaviors.user import IPloneUser
from kitconcept.intranet.behaviors.clm import ICLM
from plone import api
from plone.app.uuid.utils import uuidToObject


def person_userid(uid: str | None) -> str | None:
    """The user ID of the login linked to the Person with ``uid``, if any."""
    if not uid:
        return None
    person = uuidToObject(uid, unrestricted=True)
    if person is None:
        return None
    plone_user = IPloneUser(person, None)
    username = plone_user.username if plone_user is not None else None
    if not username:
        return None
    user = api.user.get(username=username)
    return user.getId() if user is not None else None


def author_userids(obj) -> list[str]:
    """User IDs of the item's CLM Authors."""
    clm = ICLM(obj, None)
    uids = (clm.authors or []) if clm is not None else []
    userids = (person_userid(uid) for uid in uids)
    return list(dict.fromkeys(userid for userid in userids if userid))


def content_owner_uid(obj) -> str | None:
    """UID of the Content Owner Person, inherited from the nearest parent."""
    for item in obj.aq_chain:
        clm = ICLM(item, None)
        if clm is not None and clm.responsible_person:
            return clm.responsible_person
    return None


def content_owner_userid(obj) -> str | None:
    """User ID of the item's Content Owner, inherited from the nearest parent."""
    return person_userid(content_owner_uid(obj))


def feedback_userid(obj) -> str | None:
    """User ID of who gets feedback: "Feedback to", else the Content Owner.

    Follows the feedback email: when "Feedback to" is set, only that person
    is considered, even if they have no login.
    """
    clm = ICLM(obj, None)
    feedback_person = clm.feedback_person if clm is not None else None
    if feedback_person:
        return person_userid(feedback_person)
    return content_owner_userid(obj)
