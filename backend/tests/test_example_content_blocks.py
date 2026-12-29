"""The blocks of the example content are complete and of a known type.

A block without ``@type`` shows as "Unknown Block" in Volto, and the REST API
stores it without complaint.
https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/509
"""

from collections.abc import Iterator
from pathlib import Path

import json
import pytest


BACKEND = Path(__file__).parent.parent
CONTENT_FOLDERS = {
    "distribution": BACKEND
    / "src/kitconcept/intranet/distributions/intranet/content/content",
    "ai-content": BACKEND / "example_content/ai-content/content",
}

# Add a type here when the example content starts to use a block that the
# frontend registers.
KNOWN_TYPES = {
    "__button",
    "accordion",
    "accordionPanel",
    "banner",
    "carousel",
    "description",
    "eventCalendar",
    "eventMetadata",
    "gridBlock",
    "heading",
    "highlight",
    "iframe",
    "image",
    "introduction",
    "listing",
    "logos",
    "maps",
    "plate",
    "rssBlock",
    "schemaForm",
    "search",
    "separator",
    "slate",
    "slateTable",
    "slider",
    "teaser",
    "title",
    "toc",
    "video",
}


def containers(value) -> Iterator[dict]:
    """All dicts with ``blocks``, nested ones included."""
    if isinstance(value, dict):
        if isinstance(value.get("blocks"), dict):
            yield value
        for child in value.values():
            yield from containers(child)
    elif isinstance(value, list):
        for child in value:
            yield from containers(child)


def problems(item: dict) -> list[str]:
    found = []
    for container in containers(item):
        blocks = container["blocks"]
        for block_id, block in blocks.items():
            type_ = block.get("@type")
            if type_ not in KNOWN_TYPES:
                found.append(f"{block_id}: unknown @type {type_!r}")
            elif type_ == "slate" and "text" in block and not block.get("value"):
                found.append(f"{block_id}: slate block with text but no value")
        layout = (container.get("blocks_layout") or {}).get("items") or []
        found.extend(
            f"{block_id}: in blocks_layout but not in blocks"
            for block_id in layout
            if block_id not in blocks
        )
    return found


@pytest.mark.parametrize("name", CONTENT_FOLDERS)
def test_example_content_blocks(name):
    files = sorted(CONTENT_FOLDERS[name].glob("*/data.json"))
    assert files
    found = {}
    for file in files:
        item = json.loads(file.read_text())
        if item_problems := problems(item):
            found[item["@id"]] = item_problems
    assert found == {}


@pytest.mark.parametrize(
    "block,expected",
    [
        ({"text": "## Markdown"}, "unknown @type None"),
        ({"@type": "nope"}, "unknown @type 'nope'"),
        ({"@type": "slate", "text": "Text"}, "text but no value"),
    ],
)
def test_problems_are_found(block, expected):
    nested = {"@type": "gridBlock", "blocks": {"b": block}}
    for item in ({"blocks": {"b": block}}, {"blocks": {"a": nested}}):
        assert [expected in problem for problem in problems(item)] == [True]


def test_layout_without_block_is_found():
    item = {"blocks": {}, "blocks_layout": {"items": ["gone"]}}
    assert problems(item) == ["gone: in blocks_layout but not in blocks"]
