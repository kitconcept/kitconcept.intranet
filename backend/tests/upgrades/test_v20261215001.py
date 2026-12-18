"""Upgrade to 20261215001: the last_modified_by index and criterion."""

from copy import deepcopy
from kitconcept.intranet.upgrades.v20261215001 import add_dashboard_listing
from kitconcept.intranet.upgrades.v20261215001 import LISTING_ID
from plone import api
from plone.dexterity.interfaces import IDexterityFTI
from plone.registry.interfaces import IRegistry
from plone.supermodel import serializeModel
from Products.CMFCore.indexing import processQueue
from Products.GenericSetup.tool import SetupTool
from zope.component import getUtility

import pytest


PROFILE = "kitconcept.intranet:default"
SOURCE = "20261207001"
DESTINATION = "20261215001"
INDEX = "last_modified_by"
CRITERION = "plone.app.querystring.field.last_modified_by.title"
SUBMITTED_GRID_ID = "59caa15e-a9d6-4ea9-814f-294698975b48"


class TestUpgrade:
    @pytest.fixture(autouse=True)
    def _setup(self, portal):
        self.portal = portal
        self.setup_tool: SetupTool = api.portal.get_tool("portal_setup")
        with api.env.adopt_roles(["Manager"]):
            doc = api.content.create(self.portal, "Document", id="doc", title="Doc")
            self.creator = doc.Creator()
            # Index the document now, while the catalog has no such index yet
            processQueue()
            catalog = api.portal.get_tool("portal_catalog")
            catalog.delIndex(INDEX)
            catalog.delColumn(INDEX)
            registry = getUtility(IRegistry)
            for key in list(registry.records.keys()):
                if key.startswith("plone.app.querystring.field.last_modified_by."):
                    del registry.records[key]
        self.setup_tool.setLastVersionForProfile(PROFILE, SOURCE)

    def test_step_is_pending(self):
        steps = self.setup_tool.listUpgrades(PROFILE)
        assert steps
        step = steps[0] if isinstance(steps[0], dict) else steps[0][0]
        assert step["ssource"] == SOURCE
        assert step["sdest"] == DESTINATION

    def test_upgrade(self):
        catalog = api.portal.get_tool("portal_catalog")
        with api.env.adopt_roles(["Manager"]):
            self.setup_tool.upgradeProfile(PROFILE, dest=DESTINATION)
        assert INDEX in catalog.indexes()
        assert INDEX in catalog.schema()
        title = getUtility(IRegistry)[CRITERION]
        assert title == "label_last_modified_by"
        assert title.default == "Last modified by"
        assert title.domain == "kitconcept.intranet"
        brains = catalog.unrestrictedSearchResults(id="doc")
        assert brains[0].last_modified_by == self.creator
        assert catalog.unrestrictedSearchResults(
            id="doc", last_modified_by=self.creator
        )

    def test_upgrade_keeps_other_registry_settings(self):
        """Only the new criterion is imported, not the whole registry step."""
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

    def test_adds_listing_next_to_submitted(self):
        self._save_layout(lambda blocks, layout: None)
        add_dashboard_listing(None)
        blocks, _ = self._layout()
        grid = blocks[SUBMITTED_GRID_ID]
        assert grid["blocks_layout"]["items"][-1] == LISTING_ID
        assert grid["blocks"][LISTING_ID]["headline"] == "Recently modified by me"

    def test_adds_new_grid_without_submitted_grid(self):
        def remove_submitted_grid(blocks, layout):
            del blocks[SUBMITTED_GRID_ID]
            layout["items"].remove(SUBMITTED_GRID_ID)

        self._save_layout(remove_submitted_grid)
        add_dashboard_listing(None)
        blocks, layout = self._layout()
        grid_id = layout["items"][-1]
        assert blocks[grid_id]["@type"] == "gridBlock"
        assert blocks[grid_id]["blocks_layout"]["items"] == [LISTING_ID]

    def test_keeps_layout_with_listing(self):
        source = self.fti.model_source
        add_dashboard_listing(None)
        assert self.fti.model_source == source
