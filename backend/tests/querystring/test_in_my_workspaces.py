from AccessControl.SecurityManagement import getSecurityManager
from AccessControl.SecurityManagement import noSecurityManager
from AccessControl.SecurityManagement import setSecurityManager
from plone import api
from plone.app.querystring.querybuilder import QueryBuilder
from plone.app.testing.interfaces import SITE_OWNER_NAME

import pytest


QUERY = [
    {
        "i": "path",
        "o": "plone.app.querystring.operation.string.inMyWorkspaces",
        "v": "",
    }
]


class TestInMyWorkspaces:
    @pytest.fixture(autouse=True)
    def _setup(self, portal, http_request):
        self.portal = portal
        self.request = http_request
        with api.env.adopt_user(SITE_OWNER_NAME):
            for userid in ("alice", "bob", "carol"):
                api.user.create(
                    email=f"{userid}@example.com",
                    username=userid,
                    roles=["Manager"],
                )
        with api.env.adopt_user("alice"):
            workspace = api.content.create(
                container=portal, type="Workspace", id="alice-ws", title="Alice"
            )
            api.content.create(workspace, "WikiPage", id="alice-doc", title="A")
        with api.env.adopt_user("bob"):
            workspace = api.content.create(
                container=portal, type="Workspace", id="bob-ws", title="Bob"
            )
            api.content.create(workspace, "WikiPage", id="bob-doc", title="B")
            api.content.create(portal, "Document", id="outside", title="Outside")

    def ids_for(self, userid=None):
        """Run QUERY through the querybuilder, as the listing block does."""
        builder = QueryBuilder(self.portal, self.request)
        if userid is None:
            security_manager = getSecurityManager()
            noSecurityManager()
            try:
                assert api.user.is_anonymous()
                brains = builder._makequery(query=QUERY, brains=True)
            finally:
                setSecurityManager(security_manager)
        else:
            with api.env.adopt_user(userid):
                brains = builder._makequery(query=QUERY, brains=True)
        return {brain.getId for brain in brains}

    def test_content_in_my_workspaces(self):
        assert self.ids_for("alice") == {"alice-ws", "alice-doc"}
        assert self.ids_for("bob") == {"bob-ws", "bob-doc"}

    def test_user_without_workspaces_sees_nothing(self):
        assert self.ids_for("carol") == set()

    def test_anonymous_sees_nothing(self):
        assert self.ids_for() == set()

    def test_criterion_is_registered(self):
        registry = api.portal.get_tool("portal_registry")
        prefix = "plone.app.querystring"
        operation = f"{prefix}.operation.string.inMyWorkspaces"
        assert operation in registry[f"{prefix}.field.path.operations"]
        assert (
            registry[f"{operation}.operation"]
            == "kitconcept.intranet.queryparser._inMyWorkspaces"
        )
