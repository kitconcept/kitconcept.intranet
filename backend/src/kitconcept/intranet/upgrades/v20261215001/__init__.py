from copy import deepcopy
from lxml import etree
from pathlib import Path
from plone import api
from plone.app.registry.exportimport.handler import RegistryImporter
from plone.dexterity.interfaces import IDexterityFTI
from plone.registry.interfaces import IRegistry
from plone.supermodel import serializeModel
from zope.component import getUtility
from zope.component import queryUtility

import logging


logger = logging.getLogger("kitconcept.intranet")

QUERYSTRING_XML = (
    Path(__file__).parent.parent.parent / "profiles/default/registry/querystring.xml"
)
CRITERION_PREFIX = "plone.app.querystring.field.last_modified_by"


class _ImportEnviron:
    """The parts of a GenericSetup import context RegistryImporter uses."""

    def getLogger(self, name):
        return logging.getLogger(name)

    def shouldPurge(self):
        return False


def add_querystring_criterion(context):
    """Register only the "Last modified by" criterion from querystring.xml.

    Importing the whole plone.app.registry step would also re-apply the
    other registry files of the profile and reset settings changed on the
    site, such as the mail sender name.
    """
    tree = etree.fromstring(QUERYSTRING_XML.read_bytes())
    for node in list(tree):
        if not isinstance(node.tag, str) or node.get("prefix") != CRITERION_PREFIX:
            tree.remove(node)
    importer = RegistryImporter(getUtility(IRegistry), _ImportEnviron())
    importer.importDocument(etree.tostring(tree))


def index_last_modified_by(context):
    """Fill the new last_modified_by index and metadata column.

    Nobody is recorded as last modifier yet, so the indexer falls back to the
    creator. Reindexing with idxs also updates the metadata.
    """
    catalog = api.portal.get_tool("portal_catalog")
    portal = api.portal.get()
    # An empty query returns nothing, so query everything below the site
    brains = catalog.unrestrictedSearchResults(path="/".join(portal.getPhysicalPath()))
    total = len(brains)
    for idx, brain in enumerate(brains, start=1):
        try:
            obj = brain._unrestrictedGetObject()
        except AttributeError, KeyError:
            logger.warning(f"Could not get object for {brain.getPath()}")
            continue
        obj.reindexObject(idxs=["last_modified_by"])
        if idx % 1000 == 0:
            logger.info(f"Indexed last_modified_by for {idx}/{total} items")
    logger.info(f"Indexed last_modified_by for {total} items")


SUBMITTED_LISTING_ID = "cef75149-6b7f-4059-b0dc-45d512732c04"
LISTING_ID = "3f9a6c2e-8b1d-4e7a-9c5f-2a4b6d8e0f13"
GRID_ID = "7d2e4b9a-1c3f-4a6e-8b5d-0f9e2c4a6b81"
MAX_GRID_COLUMNS = 4
LISTING = {
    "@type": "listing",
    "headline": "Recently modified by me",
    "headlineTag": "h2",
    "querystring": {
        "limit": "5",
        "query": [
            {
                "i": "portal_type",
                "o": "plone.app.querystring.operation.selection.none",
                "v": ["Dashboard", "Image"],
            },
            {
                "i": "last_modified_by",
                "o": "plone.app.querystring.operation.string.currentUser",
                "v": "",
            },
        ],
        "sort_on": "modified",
        "sort_order": "descending",
        "sort_order_boolean": True,
    },
    "variation": "default",
}


def _has_listing(blocks: dict) -> bool:
    """Whether a listing (also inside a grid) already filters on last_modified_by."""
    for block in blocks.values():
        if _has_listing(block.get("blocks") or {}):
            return True
        query = (block.get("querystring") or {}).get("query") or []
        if any(criterion.get("i") == "last_modified_by" for criterion in query):
            return True
    return False


def add_dashboard_listing(context):
    """Add the "Recently modified by me" listing to a saved Dashboard layout.

    set_dashboard_layout never overwrites a saved layout, so sites that already
    have one would not get the new listing. It goes next to "Submitted for
    publication" if that grid has room, otherwise into a new grid at the end.
    """
    fti = queryUtility(IDexterityFTI, name="Dashboard")
    if fti is None or not fti.model_source:
        return
    model = fti.lookupModel()
    schema = model.schema
    if "blocks" not in schema or "blocks_layout" not in schema:
        return
    blocks = deepcopy(schema["blocks"].default) or {}
    blocks_layout = deepcopy(schema["blocks_layout"].default) or {"items": []}
    if _has_listing(blocks):
        return
    for block in blocks.values():
        columns = block.get("blocks") or {}
        items = (block.get("blocks_layout") or {}).get("items") or []
        if (
            block.get("@type") == "gridBlock"
            and SUBMITTED_LISTING_ID in columns
            and len(items) < MAX_GRID_COLUMNS
        ):
            columns[LISTING_ID] = deepcopy(LISTING)
            items.append(LISTING_ID)
            block["blocks_layout"] = {"items": items}
            break
    else:
        blocks[GRID_ID] = {
            "@type": "gridBlock",
            "blocks": {LISTING_ID: deepcopy(LISTING)},
            "blocks_layout": {"items": [LISTING_ID]},
        }
        blocks_layout.setdefault("items", []).append(GRID_ID)
        schema["blocks_layout"].default = blocks_layout
    schema["blocks"].default = blocks
    # manage_changeProperties fires the event that syncs the generated schema
    fti.manage_changeProperties(model_source=serializeModel(model))
    logger.info("Added the Recently modified by me listing to the Dashboard layout")
