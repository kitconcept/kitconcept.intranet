from Acquisition import aq_base
from datetime import UTC
from datetime import datetime
from Missing import MV
from plone import api
from plone.app.contentlisting.interfaces import IContentListingObject
from plone.app.discussion.comment import Comment
from plone.app.discussion.interfaces import IConversation
from plone.restapi.interfaces import ISerializeToJsonSummary
from plone.restapi.serializer.converters import json_compatible
from zope.component import getMultiAdapter


def test_discussion_listing_dates(integration, monkeypatch):
    portal = integration["portal"]
    catalog = portal.portal_catalog
    comment = Comment()
    comment.text = "A discussion item"
    comment.creation_date = datetime(2026, 1, 2, 12, tzinfo=UTC)
    comment.modification_date = datetime(2026, 1, 3, 15, tzinfo=UTC)

    with api.env.adopt_roles(["Manager"]):
        document = api.content.create(
            container=portal,
            type="Document",
            title="Discussion",
            effective_date=datetime(2026, 1, 1, tzinfo=UTC),
        )
        IConversation(document).addComment(comment)
        (brain,) = catalog.unrestrictedSearchResults(portal_type="Discussion Item")
        (document_brain,) = catalog.unrestrictedSearchResults(UID=document.UID())

    def unexpected_traversal(*args, **kwargs):
        raise AssertionError("Summary dates must come from the catalog brain")

    monkeypatch.setattr(type(aq_base(brain)), "getObject", unexpected_traversal)
    request = integration["request"]
    request.form["metadata_fields"] = [
        "CreationDate",
        "EffectiveDate",
        "ModificationDate",
    ]
    summary = getMultiAdapter((brain, request), ISerializeToJsonSummary)()
    assert summary["CreationDate"] == json_compatible(brain.created)
    assert summary["EffectiveDate"] == json_compatible(brain.effective)
    assert summary["ModificationDate"] == json_compatible(brain.modified)

    listing = IContentListingObject(document_brain)
    assert listing.CreationDate() == document_brain.CreationDate
    assert listing.EffectiveDate() == document_brain.EffectiveDate
    assert listing.ModificationDate() == document_brain.ModificationDate

    # Other portal types also fall back when their display dates are empty.
    document_brain.CreationDate = MV
    document_brain.EffectiveDate = ""
    document_brain.ModificationDate = None
    assert listing.CreationDate() == document_brain.created
    assert listing.EffectiveDate() == document_brain.effective
    assert listing.ModificationDate() == document_brain.modified
