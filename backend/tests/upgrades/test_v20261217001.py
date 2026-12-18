"""Upgrade to 20261217001: the "In my workspaces" path operation."""

from copy import deepcopy
from kitconcept.intranet.upgrades.v20261217001 import add_dashboard_listing
from kitconcept.intranet.upgrades.v20261217001 import GRID_ID
from kitconcept.intranet.upgrades.v20261217001 import LISTING_ID
from kitconcept.intranet.upgrades.v20261218001 import (
    LISTING_ID as SUBMITTED_IN_MY_WORKSPACES_ID,
)
from plone import api
from plone.dexterity.interfaces import IDexterityFTI
from plone.registry.interfaces import IRegistry
from plone.supermodel import serializeModel
from Products.GenericSetup.tool import SetupTool
from zope.component import getUtility

import pytest


PROFILE = "kitconcept.intranet:default"
SOURCE = "20261207001"
DESTINATION = "20261217001"
PATH_OPERATIONS = "plone.app.querystring.field.path.operations"
OPERATION = "plone.app.querystring.operation.string.inMyWorkspaces"
MY_WORKSPACES_GRID_ID = "ee7c408b-d6f4-4a01-aad7-e72cff25ca74"


class TestUpgrade:
    @pytest.fixture(autouse=True)
    def _setup(self, portal):
        self.setup_tool: SetupTool = api.portal.get_tool("portal_setup")
        registry = getUtility(IRegistry)
        for key in list(registry.records.keys()):
            if key.startswith(f"{OPERATION}."):
                del registry.records[key]
        self.path_operations = [
            name for name in registry[PATH_OPERATIONS] if name != OPERATION
        ]
        registry[PATH_OPERATIONS] = self.path_operations
        self.setup_tool.setLastVersionForProfile(PROFILE, SOURCE)

    def test_step_is_pending(self):
        steps = self.setup_tool.listUpgrades(PROFILE)
        assert steps
        step = steps[0] if isinstance(steps[0], dict) else steps[0][0]
        assert step["ssource"] == SOURCE
        assert step["sdest"] == DESTINATION

    def test_upgrade(self):
        with api.env.adopt_roles(["Manager"]):
            self.setup_tool.upgradeProfile(PROFILE, dest=DESTINATION)
        registry = getUtility(IRegistry)
        # Appended to Plone's path operations, which are kept
        assert registry[PATH_OPERATIONS] == [*self.path_operations, OPERATION]
        title = registry[f"{OPERATION}.title"]
        assert title == "label_in_my_workspaces"
        assert title.default == "In my workspaces"
        assert title.domain == "kitconcept.intranet"
        assert (
            registry[f"{OPERATION}.operation"]
            == "kitconcept.intranet.queryparser._inMyWorkspaces"
        )

    def test_upgrade_keeps_other_registry_settings(self):
        """Only the new records are imported, not the whole registry step."""
        registry = getUtility(IRegistry)
        registry["plone.email_from_name"] = "Custom sender"
        with api.env.adopt_roles(["Manager"]):
            self.setup_tool.upgradeProfile(PROFILE, dest=DESTINATION)
        assert registry["plone.email_from_name"] == "Custom sender"


class TestAddDashboardListing:
    """add_dashboard_listing updates a Dashboard layout saved before the upgrade."""

    @pytest.fixture(autouse=True)
    def _setup(self, portal):
        self.fti = getUtility(IDexterityFTI, name="Dashboard")
        original = self.fti.model_source
        yield
        # The generated schema survives the transaction abort: restore it
        self.fti.manage_changeProperties(model_source=original)

    def _save_layout(self, change):
        """Save a layout without the new listing, then let change() edit it."""
        model = self.fti.lookupModel()
        blocks = deepcopy(model.schema["blocks"].default)
        blocks_layout = deepcopy(model.schema["blocks_layout"].default)
        del blocks[GRID_ID]
        blocks_layout["items"].remove(GRID_ID)
        # Added by the later upgrade 20261218001, so not in a layout saved here
        for block in blocks.values():
            grid = block.get("blocks") or {}
            if SUBMITTED_IN_MY_WORKSPACES_ID in grid:
                del grid[SUBMITTED_IN_MY_WORKSPACES_ID]
                block["blocks_layout"]["items"].remove(SUBMITTED_IN_MY_WORKSPACES_ID)
        change(blocks, blocks_layout)
        model.schema["blocks"].default = blocks
        model.schema["blocks_layout"].default = blocks_layout
        self.fti.manage_changeProperties(model_source=serializeModel(model))

    def _layout(self):
        schema = self.fti.lookupSchema()
        return schema["blocks"].default, schema["blocks_layout"].default

    def test_adds_grid_after_my_workspaces(self):
        self._save_layout(lambda blocks, layout: None)
        add_dashboard_listing(None)
        blocks, layout = self._layout()
        items = layout["items"]
        assert items[items.index(MY_WORKSPACES_GRID_ID) + 1] == GRID_ID
        listing = blocks[GRID_ID]["blocks"][LISTING_ID]
        assert listing["headline"] == "Recent changes in my workspaces"

    def test_adds_grid_at_the_end_without_my_workspaces(self):
        def remove_my_workspaces_grid(blocks, layout):
            del blocks[MY_WORKSPACES_GRID_ID]
            layout["items"].remove(MY_WORKSPACES_GRID_ID)

        self._save_layout(remove_my_workspaces_grid)
        add_dashboard_listing(None)
        blocks, layout = self._layout()
        assert layout["items"][-1] == GRID_ID
        assert blocks[GRID_ID]["blocks_layout"]["items"] == [LISTING_ID]

    def test_keeps_layout_with_listing(self):
        source = self.fti.model_source
        add_dashboard_listing(None)
        assert self.fti.model_source == source
