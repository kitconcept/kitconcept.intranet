#!/usr/bin/env python3
"""Replace the "Unknown Block" texts of the demo site with slate blocks.

Some pages of plone-intranet.kitconcept.io store their text as raw Markdown
in a block without ``@type``, or in a slate block without ``value``. The
AI search corpus (``example_content/ai-content``) has the same pages, by UID,
with the text converted to slate blocks; this script copies those blocks to
the site. A page is only changed if its broken block still has the text the
corpus blocks were made from.

Without ``--apply`` nothing is written, and no login is needed. With
``--apply`` the old ``blocks`` and ``blocks_layout`` of all pages are saved to
the ``--backup`` file first. Run it from ``backend/``:

    uv run python scripts/fix_untyped_blocks.py \\
        --url https://plone-intranet.kitconcept.io

Ticket: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/509
"""

from __future__ import annotations

from collections.abc import Callable
from functools import partial
from kitconcept.intranet.utils import plone_client
from pathlib import Path

import argparse
import json
import re
import requests
import sys


CORPUS = Path(__file__).parent.parent / "example_content" / "ai-content" / "content"
CHANGE_NOTE = "Convert Markdown text to slate blocks"


def is_broken(block: dict) -> bool:
    if "text" not in block:
        return False
    return "@type" not in block or (
        block["@type"] == "slate" and not block.get("value")
    )


def words(text: str) -> str:
    """``text`` without Markdown list, heading and bold marks and whitespace."""
    text = re.sub(r"^\s*(#{1,6}|[-*]|\d+\.)\s+", "", text, flags=re.MULTILINE)
    return re.sub(r"\s+", "", text.replace("**", ""))


def fixed(page: dict, corpus: dict) -> dict | None:
    """The new ``blocks`` and ``blocks_layout``; None if the text differs."""
    blocks: dict = {}
    items: list[str] = []
    for block_id in page["blocks_layout"]["items"]:
        block = page["blocks"][block_id]
        if not is_broken(block):
            blocks[block_id] = block
            items.append(block_id)
            continue
        # A corpus block that the page does not have, or has only broken.
        new_ids = [
            key
            for key in corpus["blocks_layout"]["items"]
            if corpus["blocks"][key]["@type"] == "slate"
            and (key == block_id or key not in page["blocks"])
        ]
        new_text = "".join(corpus["blocks"][key]["plaintext"] for key in new_ids)
        if not new_ids or words(new_text) != words(block["text"]):
            return None
        blocks.update({key: corpus["blocks"][key] for key in new_ids})
        items.extend(new_ids)
    return {"blocks": blocks, "blocks_layout": {"items": items}}


def anonymous_get(url: str, user_agent: str) -> Callable[[str], dict]:
    """Read pages without a login; ``{}`` for pages that are not public."""
    session = requests.Session()
    session.headers.update({"Accept": "application/json", "User-Agent": user_agent})

    def get(path: str) -> dict:
        response = session.get(
            f"{url.rstrip('/')}/++api++{path}", timeout=plone_client.DEFAULT_TIMEOUT
        )
        return response.json() if response.ok else {}

    return get


def has_slate_text(item: dict) -> bool:
    return any(
        block.get("@type") == "slate" and block.get("value")
        for block in (item.get("blocks") or {}).values()
    )


def collect(get: Callable[[str], dict]) -> tuple[dict, dict]:
    """The new and the old blocks of the pages to change, by path."""
    new: dict[str, dict] = {}
    old: dict[str, dict] = {}
    for file in sorted(CORPUS.glob("*/data.json")):
        corpus = json.loads(file.read_text())
        if not has_slate_text(corpus):
            continue
        path = corpus["@id"]
        page = get(path)
        blocks = page.get("blocks") or {}
        if page.get("UID") != corpus["UID"] or not any(map(is_broken, blocks.values())):
            continue
        change = fixed(page, corpus)
        if change is None:
            print(f"skip   {path}: the text differs from the corpus")
            continue
        old[path] = {key: page[key] for key in ("blocks", "blocks_layout")}
        new[path] = change
        print(f"change {path}: {len(blocks)} -> {len(change['blocks'])} blocks")
    return new, old


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    plone_client.add_arguments(parser)
    parser.add_argument("--apply", action="store_true", help="Write the changes")
    parser.add_argument(
        "--backup",
        type=Path,
        default=Path("fix_untyped_blocks_backup.json"),
        help="File for the old blocks (must not exist yet)",
    )
    args = parser.parse_args()

    if not args.apply:
        new, _ = collect(anonymous_get(args.url, args.user_agent))
        print(f"{len(new)} pages to change (dry run, nothing written)")
        return

    if args.backup.exists():
        sys.exit(f"{args.backup} exists already, choose another --backup file")
    client = plone_client.from_args(args)
    new, old = collect(partial(client.request, "GET", missing_ok=True))
    args.backup.write_text(json.dumps(old, indent=2, ensure_ascii=False))
    print(f"old blocks of {len(old)} pages saved to {args.backup}")
    for path, change in new.items():
        client.patch(path, {**change, "changeNote": CHANGE_NOTE})
        print(f"done   {path}")


if __name__ == "__main__":
    try:
        main()
    except plone_client.PloneClientError as error:
        sys.exit(str(error))
