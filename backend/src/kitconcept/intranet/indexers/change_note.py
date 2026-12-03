from plone.app.versioningbehavior.behaviors import IVersioningSupport
from plone.indexer import indexer
from Products.CMFCore.utils import getToolByName
from Products.CMFEditions.interfaces.IArchivist import ArchivistUnregisteredError


@indexer(IVersioningSupport)
def last_change_note(obj):
    """Newest change note, for the table listing: the comment of the newest
    version, or of the newest version before it that has one.

    The versioning behavior does not store the change note on the item, only
    as the comment of the version it saves. Read through the archivist, which
    does not check the "Access previous versions" permission of the user who
    triggers the reindex.
    """
    archivist = getToolByName(obj, "portal_archivist")
    try:
        history = archivist.getHistoryMetadata(obj)
    except ArchivistUnregisteredError:
        history = None
    if not history:
        raise AttributeError("last_change_note")
    for selector in range(history.getLength(countPurged=False) - 1, -1, -1):
        metadata = history.retrieve(selector, countPurged=False)["metadata"]
        comment = metadata["sys_metadata"]["comment"]
        if comment:
            return comment
    raise AttributeError("last_change_note")
