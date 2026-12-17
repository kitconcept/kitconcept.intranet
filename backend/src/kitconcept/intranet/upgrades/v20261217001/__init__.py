from copy import deepcopy
from lxml import etree
from pathlib import Path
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
OPERATION = "plone.app.querystring.operation.string.inMyWorkspaces"
NODES = {OPERATION, "plone.app.querystring.field.path.operations"}


class _ImportEnviron:
    """The parts of a GenericSetup import context RegistryImporter uses."""

    def getLogger(self, name):
        return logging.getLogger(name)

    def shouldPurge(self):
        return False


def add_querystring_criterion(context):
    """Register only the "In my workspaces" operation from querystring.xml.

    Importing the whole plone.app.registry step would also re-apply the
    other registry files of the profile and reset settings changed on the
    site, such as the mail sender name.
    """
    tree = etree.fromstring(QUERYSTRING_XML.read_bytes())
    for node in list(tree):
        if (
            not isinstance(node.tag, str)
            or (node.get("prefix") or node.get("name")) not in NODES
        ):
            tree.remove(node)
    importer = RegistryImporter(getUtility(IRegistry), _ImportEnviron())
    importer.importDocument(etree.tostring(tree))


MY_WORKSPACES_LISTING_ID = "89c27ecf-879e-4b6c-a9f4-c08a644d0bd2"
GRID_ID = "b5f68968-07f6-46d2-91b5-01f3f51196bc"
LISTING_ID = "f8bf5e8c-c204-48d4-9cfe-41022a8c7386"
LISTING = {
    "@type": "listing",
    "headline": "Recent changes in my workspaces",
    "headlineTag": "h2",
    "querystring": {
        "limit": "5",
        "query": [
            {
                "i": "path",
                "o": OPERATION,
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
    """Whether a listing (also inside a grid) already uses the operation."""
    for block in blocks.values():
        if _has_listing(block.get("blocks") or {}):
            return True
        query = (block.get("querystring") or {}).get("query") or []
        if any(criterion.get("o") == OPERATION for criterion in query):
            return True
    return False


def add_dashboard_listing(context):
    """Add the "Recent changes in my workspaces" listing to a saved layout.

    set_dashboard_layout never overwrites a saved layout, so sites that already
    have one would not get the new listing. It goes into a new grid right after
    the grid with "My workspaces", or at the end if that grid is gone.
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
    blocks[GRID_ID] = {
        "@type": "gridBlock",
        "blocks": {LISTING_ID: deepcopy(LISTING)},
        "blocks_layout": {"items": [LISTING_ID]},
    }
    items = blocks_layout.setdefault("items", [])
    position = len(items)
    for index, block_id in enumerate(items):
        if MY_WORKSPACES_LISTING_ID in (blocks.get(block_id) or {}).get("blocks", {}):
            position = index + 1
            break
    items.insert(position, GRID_ID)
    schema["blocks"].default = blocks
    schema["blocks_layout"].default = blocks_layout
    # manage_changeProperties fires the event that syncs the generated schema
    fti.manage_changeProperties(model_source=serializeModel(model))
    logger.info("Added the Recent changes in my workspaces listing to the Dashboard")
