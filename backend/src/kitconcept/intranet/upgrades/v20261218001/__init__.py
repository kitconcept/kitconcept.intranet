from copy import deepcopy
from kitconcept.intranet.upgrades.v20261217001 import OPERATION
from plone.dexterity.interfaces import IDexterityFTI
from plone.supermodel import serializeModel
from zope.component import queryUtility

import logging


logger = logging.getLogger("kitconcept.intranet")

SUBMITTED_LISTING_ID = "cef75149-6b7f-4059-b0dc-45d512732c04"
GRID_ID = "38f0922b-6fd0-4c8f-8eaf-e0ad68459e89"
LISTING_ID = "fdacbb1f-872c-4c97-8b79-704316ce6d76"
LISTING = {
    "@type": "listing",
    "headline": "Submitted for publication in my workspaces",
    "headlineTag": "h2",
    "querystring": {
        "limit": "5",
        "query": [
            {
                "i": "review_state",
                "o": "plone.app.querystring.operation.selection.any",
                "v": ["pending"],
            },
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


def _is_listing(block: dict) -> bool:
    """Whether a block lists pending content in the user's workspaces."""
    query = (block.get("querystring") or {}).get("query") or []
    operations = {criterion.get("o") for criterion in query}
    pending = any(
        criterion.get("i") == "review_state" and "pending" in (criterion.get("v") or [])
        for criterion in query
    )
    return OPERATION in operations and pending


def _has_listing(blocks: dict) -> bool:
    """Whether the listing (also inside a grid) is already there."""
    for block_id, block in blocks.items():
        if block_id == LISTING_ID or _is_listing(block):
            return True
        if _has_listing(block.get("blocks") or {}):
            return True
    return False


def add_dashboard_listing(context):
    """Add "Submitted for publication in my workspaces" to a saved layout.

    set_dashboard_layout never overwrites a saved layout, so sites that already
    have one would not get the new listing. It goes next to "Submitted for
    publication" in the same grid, or into a new grid at the end if that grid
    is gone.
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
    grid = next(
        (
            block
            for block in blocks.values()
            if SUBMITTED_LISTING_ID in (block.get("blocks") or {})
        ),
        None,
    )
    if grid is not None:
        grid["blocks"][LISTING_ID] = deepcopy(LISTING)
        items = grid.setdefault("blocks_layout", {}).setdefault("items", [])
        position = (
            items.index(SUBMITTED_LISTING_ID) + 1
            if SUBMITTED_LISTING_ID in items
            else len(items)
        )
        items.insert(position, LISTING_ID)
    else:
        blocks[GRID_ID] = {
            "@type": "gridBlock",
            "blocks": {LISTING_ID: deepcopy(LISTING)},
            "blocks_layout": {"items": [LISTING_ID]},
        }
        blocks_layout.setdefault("items", []).append(GRID_ID)
    schema["blocks"].default = blocks
    schema["blocks_layout"].default = blocks_layout
    # manage_changeProperties fires the event that syncs the generated schema
    fti.manage_changeProperties(model_source=serializeModel(model))
    logger.info(
        "Added the Submitted for publication in my workspaces listing to the Dashboard"
    )
