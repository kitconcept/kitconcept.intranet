"""Upgrade to 20261203001: catalog column with the newest change note."""

from plone import api
from plone.app.testing.interfaces import SITE_OWNER_NAME
from Products.GenericSetup.tool import SetupTool

import pytest
import transaction


PROFILE = "kitconcept.intranet:default"
SOURCE = "20261120001"
DESTINATION = "20261203001"
COLUMN = "last_change_note"


@pytest.fixture
def portal(functional_portal):
    """The upgrade commits in batches: needs the functional layer."""
    yield functional_portal


def pending_steps(setup_tool: SetupTool) -> list[tuple[str, str]]:
    """Return (source, destination) of every step pending for the profile."""
    steps: list[dict] = []
    for entry in setup_tool.listUpgrades(PROFILE):
        steps.extend(entry if isinstance(entry, list) else [entry])
    return [(step["ssource"], step["sdest"]) for step in steps]


class TestUpgrade:
    """The step on a site that has content but not the column yet."""

    @pytest.fixture(autouse=True)
    def _setup(self, portal):
        self.portal = portal
        self.setup_tool: SetupTool = portal.portal_setup
        self.catalog = api.portal.get_tool("portal_catalog")
        with api.env.adopt_user(SITE_OWNER_NAME):
            workspace = api.content.create(
                container=portal, type="Workspace", title="Work"
            )
            self.page = api.content.create(
                container=workspace, type="WikiPage", title="Page"
            )
            api.portal.get_tool("portal_repository").save(
                obj=self.page, comment="Added the agenda"
            )
            self.catalog.delColumn(COLUMN)
            self.setup_tool.setLastVersionForProfile(PROFILE, SOURCE)
        transaction.commit()

    def brain(self):
        with api.env.adopt_user(SITE_OWNER_NAME):
            (brain,) = api.content.find(UID=self.page.UID())
        return brain

    def test_offered_from_source_version(self):
        assert pending_steps(self.setup_tool)[0] == (SOURCE, DESTINATION)

    def test_upgrade_adds_and_fills_column(self):
        assert COLUMN not in self.catalog.schema()
        with api.env.adopt_user(SITE_OWNER_NAME):
            self.setup_tool.upgradeProfile(PROFILE, dest=DESTINATION)
        assert COLUMN in self.catalog.schema()
        assert getattr(self.brain(), COLUMN) == "Added the agenda"

    def test_upgrade_bumps_version(self):
        with api.env.adopt_user(SITE_OWNER_NAME):
            self.setup_tool.upgradeProfile(PROFILE, dest=DESTINATION)
        assert self.setup_tool.getLastVersionForProfile(PROFILE) == (DESTINATION,)
