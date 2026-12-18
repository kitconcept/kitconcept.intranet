"""The "Submitted for publication in my workspaces" dashboard listing query."""

from kitconcept.intranet.upgrades.v20261218001 import LISTING
from plone import api
from plone.app.querystring.querybuilder import QueryBuilder
from plone.app.testing.interfaces import SITE_OWNER_NAME

import pytest


QUERY = LISTING["querystring"]["query"]


class TestSubmittedInMyWorkspaces:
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
            pending = api.content.create(
                workspace, "WikiPage", id="alice-pending", title="A"
            )
            api.content.transition(pending, transition="submit")
            api.content.create(workspace, "WikiPage", id="alice-private", title="A")
        with api.env.adopt_user("bob"):
            workspace = api.content.create(
                container=portal, type="Workspace", id="bob-ws", title="Bob"
            )
            pending = api.content.create(
                workspace, "WikiPage", id="bob-pending", title="B"
            )
            api.content.transition(pending, transition="submit")
            outside = api.content.create(
                portal, "Document", id="outside-pending", title="Outside"
            )
            api.content.transition(outside, transition="submit")

    def ids_for(self, userid):
        """Run the listing query through the querybuilder, as the block does."""
        builder = QueryBuilder(self.portal, self.request)
        with api.env.adopt_user(userid):
            brains = builder._makequery(query=QUERY, brains=True)
        return {brain.getId for brain in brains}

    def test_pending_content_in_my_workspaces(self):
        assert self.ids_for("alice") == {"alice-pending"}
        assert self.ids_for("bob") == {"bob-pending"}

    def test_user_without_workspaces_sees_nothing(self):
        assert self.ids_for("carol") == set()

    def test_matches_the_default_dashboard_layout(self):
        fti = api.portal.get_tool("portal_types")["Dashboard"]
        blocks = fti.lookupSchema()["blocks"].default
        listings = [
            listing
            for block in blocks.values()
            for listing in (block.get("blocks") or {}).values()
            if listing.get("headline") == LISTING["headline"]
        ]
        assert listings == [LISTING]
