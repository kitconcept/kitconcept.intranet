from AccessControl import getSecurityManager
from kitconcept.intranet.utils.last_modified_by import set_last_modified_by
from zope.container.interfaces import IContainerModifiedEvent
from zope.lifecycleevent.interfaces import IObjectModifiedEvent


def content_modified(obj, event: IObjectModifiedEvent):
    """Record the current user as the last modifier of the item.

    Adding, removing or reordering children fires a container modified event
    on the parent; that is not an edit of the item itself.
    """
    if IContainerModifiedEvent.providedBy(event):
        return
    userid = getSecurityManager().getUser().getId()
    if not userid:
        # Anonymous or a system process without a user
        return
    set_last_modified_by(obj, userid)
    obj.reindexObject(idxs=["last_modified_by"])
