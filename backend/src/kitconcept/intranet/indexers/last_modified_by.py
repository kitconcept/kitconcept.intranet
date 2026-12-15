from kitconcept.intranet.utils.last_modified_by import get_last_modified_by
from plone.dexterity.interfaces import IDexterityContent
from plone.indexer import indexer


@indexer(IDexterityContent)
def last_modified_by(obj):
    """User ID of the last modifier, for the "Last modified by" criterion.

    Items not edited since this was introduced fall back to their creator.
    """
    userid = get_last_modified_by(obj)
    if userid:
        return userid
    creators = obj.listCreators()
    if not creators:
        raise AttributeError("last_modified_by")
    return creators[0]
