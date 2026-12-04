from kitconcept.intranet.indexers.change_note import last_change_note
from plone import api
from plone.app.versioningbehavior.behaviors import IVersionable
from plone.dexterity.utils import createContent
from plone.restapi.serializer.converters import json_compatible
from zope.event import notify
from zope.i18nmessageid import Message
from zope.lifecycleevent import ObjectModifiedEvent

import pytest


@pytest.fixture
def portal(integration):
    yield integration["portal"]


@pytest.fixture
def page(portal):
    with api.env.adopt_roles(["Manager"]):
        workspace = api.content.create(container=portal, type="Workspace", title="Work")
        yield api.content.create(container=workspace, type="WikiPage", title="Page")


def edit(page, change_note: str = ""):
    """Edit the page like the edit form does: set the change note, then
    notify, so that the versioning behavior saves a version."""
    with api.env.adopt_roles(["Manager"]):
        IVersionable(page).changeNote = change_note
        page.title = f"{page.title}!"
        notify(ObjectModifiedEvent(page))


def indexed_note(page):
    with api.env.adopt_roles(["Manager"]):
        (brain,) = api.content.find(UID=page.UID())
    return brain.last_change_note


class TestLastChangeNote:
    def test_column_registered(self, portal):
        catalog = api.portal.get_tool("portal_catalog")
        assert "last_change_note" in catalog.schema()

    def test_new_page_shows_initial_version(self, page):
        """The default note of the first version stays a message, so that the
        REST API translates it for the reader."""
        note = indexed_note(page)
        assert isinstance(note, Message)
        assert json_compatible(note) == "Initial version"

    def test_edit_with_change_note(self, page):
        edit(page, "Fixed the budget table")
        assert indexed_note(page) == "Fixed the budget table"

    def test_newest_change_note_wins(self, page):
        edit(page, "First note")
        edit(page, "Second note")
        assert indexed_note(page) == "Second note"

    def test_newest_version_without_note_shows_previous_note(self, page):
        edit(page, "First note")
        edit(page)
        assert indexed_note(page) == "First note"

    def test_no_note_since_creation_shows_initial_version(self, page):
        edit(page)
        assert json_compatible(indexed_note(page)) == "Initial version"

    def test_no_history(self, portal):
        """An item that was never saved as a version has no change note."""
        page = createContent("WikiPage", title="Unsaved").__of__(portal)
        with pytest.raises(AttributeError):
            last_change_note(page)()
