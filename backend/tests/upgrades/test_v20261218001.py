"""Upgrade to 20261218001: "Submitted for publication in my workspaces"."""

from copy import deepcopy
from kitconcept.intranet.upgrades.v20261218001 import add_dashboard_listing
from kitconcept.intranet.upgrades.v20261218001 import GRID_ID
from kitconcept.intranet.upgrades.v20261218001 import LISTING_ID
from kitconcept.intranet.upgrades.v20261218001 import SUBMITTED_LISTING_ID
from plone import api
from plone.dexterity.interfaces import IDexterityFTI
from plone.supermodel import serializeModel
from Products.GenericSetup.tool import SetupTool
from zope.component import getUtility

import pytest


PROFILE = "kitconcept.intranet:default"
SOURCE = "20261217001"
DESTINATION = "20261218001"
SUBMITTED_GRID_ID = "59caa15e-a9d6-4ea9-814f-294698975b48"


class TestUpgrade:
    @pytest.fixture(autouse=True)
    def _setup(self, portal):
        self.setup_tool: SetupTool = api.portal.get_tool("portal_setup")
        self.setup_tool.setLastVersionForProfile(PROFILE, SOURCE)

    def test_step_is_pending(self):
        steps = self.setup_tool.listUpgrades(PROFILE)
        assert steps
        step = steps[0] if isinstance(steps[0], dict) else steps[0][0]
        assert step["ssource"] == SOURCE
        assert step["sdest"] == DESTINATION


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
        grid = blocks[SUBMITTED_GRID_ID]
        del grid["blocks"][LISTING_ID]
        grid["blocks_layout"]["items"].remove(LISTING_ID)
        change(blocks, blocks_layout)
        model.schema["blocks"].default = blocks
        model.schema["blocks_layout"].default = blocks_layout
        self.fti.manage_changeProperties(model_source=serializeModel(model))

    def _layout(self):
        schema = self.fti.lookupSchema()
        return schema["blocks"].default, schema["blocks_layout"].default

    def test_adds_listing_next_to_submitted_for_publication(self):
        self._save_layout(lambda blocks, layout: None)
        add_dashboard_listing(None)
        blocks, layout = self._layout()
        grid = blocks[SUBMITTED_GRID_ID]
        assert grid["blocks_layout"]["items"] == [SUBMITTED_LISTING_ID, LISTING_ID]
        listing = grid["blocks"][LISTING_ID]
        assert listing["headline"] == "Submitted for publication in my workspaces"
        assert GRID_ID not in layout["items"]

    def test_adds_grid_at_the_end_without_submitted_for_publication(self):
        def remove_submitted_grid(blocks, layout):
            del blocks[SUBMITTED_GRID_ID]
            layout["items"].remove(SUBMITTED_GRID_ID)

        self._save_layout(remove_submitted_grid)
        add_dashboard_listing(None)
        blocks, layout = self._layout()
        assert layout["items"][-1] == GRID_ID
        assert blocks[GRID_ID]["blocks_layout"]["items"] == [LISTING_ID]

    def test_keeps_layout_with_listing(self):
        source = self.fti.model_source
        add_dashboard_listing(None)
        assert self.fti.model_source == source
