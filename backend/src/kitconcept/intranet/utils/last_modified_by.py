"""Store the user who last modified an item.

``Creator`` only holds the original author, so the "Recently modified by me"
listing needs its own value. It is kept in an annotation, so it is not part
of any schema and is not serialized.
"""

from zope.annotation.interfaces import IAnnotations


ANNOTATION_KEY = "kitconcept.intranet.last_modified_by"


def get_last_modified_by(obj) -> str | None:
    annotations = IAnnotations(obj, None)
    if annotations is None:
        return None
    return annotations.get(ANNOTATION_KEY)


def set_last_modified_by(obj, userid: str) -> None:
    annotations = IAnnotations(obj, None)
    if annotations is None:
        return
    annotations[ANNOTATION_KEY] = userid
