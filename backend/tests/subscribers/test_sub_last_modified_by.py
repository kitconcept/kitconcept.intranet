from plone import api
from plone.app.querystring.queryparser import parseFormquery
from plone.app.testing.interfaces import SITE_OWNER_NAME

import pytest
import transaction


PASSWORD = "secret12345"  # noqa: S105


@pytest.fixture()
def portal(functional_portal):
    with api.env.adopt_user(SITE_OWNER_NAME):
        acl_users = functional_portal.acl_users
        acl_users.userFolderAddUser("author", PASSWORD, ["Manager"], [])
        acl_users.userFolderAddUser("editor", PASSWORD, ["Manager"], [])
    with api.env.adopt_user("author"):
        api.content.create(functional_portal, "Document", id="doc", title="Doc")
        api.content.create(functional_portal, "Document", id="other", title="Other")
    transaction.commit()
    yield functional_portal


@pytest.fixture()
def session_for(request_factory):
    def func(username):
        session = request_factory()
        session.auth = (username, PASSWORD)
        return session

    return func


def last_modified_by(portal, obj_id):
    brains = api.content.find(context=portal, id=obj_id, unrestricted=True)
    assert len(brains) == 1
    return brains[0].last_modified_by


class TestLastModifiedBy:
    @pytest.fixture(autouse=True)
    def _setup(self, portal, session_for):
        self.portal = portal
        self.session_for = session_for

    def test_falls_back_to_creator(self):
        assert last_modified_by(self.portal, "doc") == "author"

    def test_edit_records_the_editor(self):
        resp = self.session_for("editor").patch("/doc", json={"title": "Edited"})
        assert resp.status_code == 204
        transaction.begin()
        assert last_modified_by(self.portal, "doc") == "editor"
        assert last_modified_by(self.portal, "other") == "author"

    def test_adding_a_child_does_not_change_the_parent(self):
        with api.env.adopt_user(SITE_OWNER_NAME):
            folder = api.content.create(self.portal, "Document", id="folder")
        transaction.commit()
        resp = self.session_for("editor").post(
            "/folder", json={"@type": "Document", "id": "child", "title": "Child"}
        )
        assert resp.status_code == 201
        transaction.begin()
        assert last_modified_by(self.portal, "folder") == folder.Creator()

    def test_current_user_criterion(self):
        resp = self.session_for("editor").patch("/doc", json={"title": "Edited"})
        assert resp.status_code == 204
        transaction.begin()
        query = [
            {
                "i": "last_modified_by",
                "o": "plone.app.querystring.operation.string.currentUser",
                "v": "",
            },
            {
                "i": "portal_type",
                "o": "plone.app.querystring.operation.selection.any",
                "v": ["Document"],
            },
        ]
        with api.env.adopt_user("editor"):
            parsed = parseFormquery(self.portal, query)
            ids = {b.getId for b in api.content.find(unrestricted=True, **parsed)}
        # Created by someone else, edited by me
        assert ids == {"doc"}
