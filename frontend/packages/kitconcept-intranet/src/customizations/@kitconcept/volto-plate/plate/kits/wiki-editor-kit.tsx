/**
 * OVERRIDE wiki-editor-kit.tsx
 * REASON: Register `WikiTableKeysPlugin` (Tab / Shift+Tab between cells,
 *         no cell merging on Backspace / Delete at the cell edge) and
 *         `WikiTableNormalizePlugin` (rows hold cells only) next to the
 *         table kit. Relative imports are made absolute (shadowed files
 *         resolve relative imports against this package). Everything else
 *         is unchanged.
 * FILE: https://github.com/kitconcept/volto-plate/blob/1.0.0a39/frontend/packages/volto-plate/src/plate/kits/wiki-editor-kit.tsx
 * FILE VERSION: @kitconcept/volto-plate 1.0.0-alpha.39
 * DATE: 2026-10-08
 * TICKET: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/655
 * DEVELOPER: @reekitconcept
 * CHANGELOG:
 *  - Merge volto-plate 1.0.0-alpha.32: register the paste plugins for
 *    images (`VoltoHtmlImagePastePlugin`), styling
 *    (`VoltoPasteFormattingPlugin`) and the title
 *    (`VoltoPasteTitlePlugin`). @sneridagh
 *  - Merge volto-plate 1.0.0-alpha.33: register `CodeDrawingKit` (the
 *    Diagram element). @sneridagh
 *  - Merge volto-plate 1.0.0-alpha.34 (@plone/plate 1.0.0-alpha.24): drop
 *    `SplitHotkeyPlugin`, removed upstream. @sneridagh
 *  - Merge volto-plate 1.0.0-alpha.35: drop `ToggleKit` and replace
 *    `CommentKit` with `voltoCommentPlugin` (resolvable comment threads).
 *    @sneridagh
 *  - Merge volto-plate 1.0.0-alpha.36: register
 *    `VoltoPastePlainTextPlugin`. @sneridagh
 *  - Register `WikiCsvPastePlugin` (CSV text pastes as a table, work item
 *    751). @reekitconcept
 *  - The markdown parser also takes pastes from a code editor, whose HTML
 *    holds no formatting (`withCodeEditorPaste`). @reekitconcept
 *  - Register `WikiTableCalcPlugin` (sums in the footer row, work item
 *    750). @reekitconcept
 *  - Register `WikiTableWidthPlugin` (a pasted table with 6 or more columns
 *    is wide, with 10 or more full width).
 *    https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/823
 *    @reekitconcept
 *  - Merge volto-plate 1.0.0-alpha.39: replace `DiscussionKit` with
 *    `discussionPlugin` rendered through `discussionSlotRender`, so
 *    comments on tables and code blocks wrap the block's inner container
 *    instead of the table body / code. @Tishasoumya-02
 *  - Register `WikiTableCustomWidthPlugin` (the custom width the table's
 *    resize handle stores as `tableWidth`); the table plugin gets
 *    `disableMarginLeft` (no table indent, a stored `marginLeft` is
 *    ignored).
 *    https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/824
 *    @reekitconcept
 *  - Register `WikiTableAlignPlugin` (the table's alignment,
 *    `tableAlign: 'center'`, set from the cell toolbar).
 *    https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/836
 *    @reekitconcept
 *  - Register `MissingNodeLookupPlugin` (a lookup of a missing path no
 *    longer serialises the whole document: large pastes froze the editor).
 *    https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 *    @reekitconcept
 *  - Merge volto-plate 1.0.0-alpha.46: register `DndKit` (block drag and
 *    drop) without Aurora's `onDropFiles`. @Tishasoumya-02
 */

import { KEYS, type Value, TrailingBlockPlugin } from 'platejs';
import { type TPlateEditor, useEditorRef } from 'platejs/react';

// import { AIKit } from '@plone/plate/components/editor/plugins/ai-kit';
import { AlignKit } from '@plone/plate/components/editor/plugins/align-kit';
import { AutoformatKit } from '@plone/plate/components/editor/plugins/autoformat-kit';
import { BasicBlocksKit } from '@plone/plate/components/editor/plugins/basic-blocks-kit';
import { BasicMarksKit } from '@plone/plate/components/editor/plugins/basic-marks-kit';
import { BlockMenuKit } from '@plone/plate/components/editor/plugins/block-menu-kit';
import { BlockPlaceholderKit } from '@plone/plate/components/editor/plugins/block-placeholder-kit';
import { BlockAnatomyKit } from '@plone/plate/components/editor/plugins/block-anatomy-kit';
import { CalloutKit } from '@plone/plate/components/editor/plugins/callout-kit';
import { CodeBlockKit } from '@plone/plate/components/editor/plugins/code-block-kit';
import { ColumnKit } from '@plone/plate/components/editor/plugins/column-kit';
import { CursorOverlayKit } from '@plone/plate/components/editor/plugins/cursor-overlay-kit';
import { discussionPlugin } from '@plone/plate/components/editor/plugins/discussion-kit';
import { BlockDiscussion } from '@plone/plate/components/ui/block-discussion';
import { DndKit } from '@plone/plate/components/editor/plugins/dnd-kit';
import { DocxKit } from '@plone/plate/components/editor/plugins/docx-kit';
import { ExitBreakKit } from '@plone/plate/components/editor/plugins/exit-break-kit';
import { FontKit } from '@plone/plate/components/editor/plugins/font-kit';
import { LineHeightKit } from '@plone/plate/components/editor/plugins/line-height-kit';
import { ListKit } from '@plone/plate/components/editor/plugins/list-kit';
import { MarkdownKit } from '@plone/plate/components/editor/plugins/markdown-kit';
import { BlockWidthKit } from '@plone/plate/components/editor/plugins/block-width-kit';
import { StyleFieldsKit } from '@plone/plate/components/editor/plugins/style-fields-kit';
import { createSlashKit } from '@plone/plate/components/editor/plugins/slash-kit';
import { SuggestionKit } from '@plone/plate/components/editor/plugins/suggestion-kit';
import { TableKit } from '@plone/plate/components/editor/plugins/table-kit';
import { TocKit } from '@plone/plate/components/editor/plugins/toc-kit';
import { WikiTableKeysPlugin } from '@kitconcept/intranet/components/WikiTable/wikiTableKeysPlugin';
import { WikiTableNormalizePlugin } from '@kitconcept/intranet/components/WikiTable/wikiTableNormalizePlugin';
import { WikiCsvPastePlugin } from '@kitconcept/intranet/components/WikiTable/wikiCsvPastePlugin';
import { withCodeEditorPaste } from '@kitconcept/intranet/components/WikiTable/pasteFromCodeEditor';
import { WikiTableCalcPlugin } from '@kitconcept/intranet/components/WikiTable/wikiTableCalcPlugin';
import { WikiTableWidthPlugin } from '@kitconcept/intranet/components/WikiTable/wikiTableWidthPlugin';
import { WikiTableCustomWidthPlugin } from '@kitconcept/intranet/components/WikiTable/wikiTableCustomWidth';
import { WikiTableAlignPlugin } from '@kitconcept/intranet/components/WikiTable/wikiTableAlign';
import { MissingNodeLookupPlugin } from '@kitconcept/intranet/components/WikiEditor/missingNodeLookupPlugin';

import { discussionSlotRender } from '@kitconcept/volto-plate/plate/discussion-slot';
import { CodeDrawingKit } from '@kitconcept/volto-plate/plate/plugins/code-drawing-kit';
import { VoltoFloatingToolbarKit } from '@kitconcept/volto-plate/plate/plugins/volto-floating-toolbar-kit';
import { VoltoClipboardImagePastePlugin } from '@kitconcept/volto-plate/plate/plugins/volto-clipboard-image-paste';
import { VoltoHtmlImagePastePlugin } from '@kitconcept/volto-plate/plate/plugins/volto-html-image-paste';
import { VoltoImageDropPlugin } from '@kitconcept/volto-plate/plate/plugins/volto-image-drop';
import { VoltoPasteFormattingPlugin } from '@kitconcept/volto-plate/plate/plugins/volto-paste-formatting';
import { VoltoPastePlainTextPlugin } from '@kitconcept/volto-plate/plate/plugins/volto-paste-plain-text';
import { VoltoPasteTitlePlugin } from '@kitconcept/volto-plate/plate/plugins/volto-paste-title';
import { VoltoLinkKit } from '@kitconcept/volto-plate/plate/plugins/volto-link-kit';
import { VoltoMentionKit } from '@kitconcept/volto-plate/plate/plugins/volto-mention-kit';
import { voltoCommentPlugin } from '@kitconcept/volto-plate/plate/plugins/comment-resolution';
import { SidebarPlugin } from '@kitconcept/volto-plate/plate/plugins/volto-sidebar';
import { DateKit } from '@kitconcept/volto-plate/plate/plugins/date-kit';
import { slashMenu } from '@kitconcept/volto-plate/plate/wiki/slash-menu';
import { WikiSlashInputElement } from '@kitconcept/volto-plate/plate/wiki/date-slash-input';
import { overrideKitPlugin } from '@kitconcept/volto-plate/plate/kits/override-kit-plugin';

// Swap in the addon's own slash-input component so typing a second "/" right
// after the slash menu opens (i.e. "//") shows a date picker instead of the
// command list — see wiki/date-slash-input.tsx.
const WikiSlashKit = overrideKitPlugin(
  createSlashKit({ menu: slashMenu }),
  KEYS.slashInput,
  { node: { component: WikiSlashInputElement } },
);
// Suppress Aurora's onDropFiles: it inserts files through PlaceholderPlugin,
// which this kit doesn't load, so dropping a non-image file threw. Image drops
// are handled by VoltoImageDropPlugin.
const WikiDndKit = DndKit.map((plugin) =>
  plugin.extend(() => ({ options: { onDropFiles: undefined } })),
);

export const WikiEditorKit = [
  // OVERRIDE (893): a lookup of a missing path doesn't serialise the
  // document (Plate's list plugin made large pastes take 40 s)
  MissingNodeLookupPlugin,

  // ...AIKit,
  ...BlockMenuKit,

  // Elements
  ...BasicBlocksKit,
  ...CodeBlockKit,
  ...CodeDrawingKit,
  // OVERRIDE (824): no table indent (Plate's `marginLeft`, set by dragging
  // the first column's left edge): Confluence has none, and a wiki table
  // starts at the text column.
  ...TableKit.map((plugin) =>
    plugin.key === KEYS.table
      ? plugin.configure({ options: { disableMarginLeft: true } } as never)
      : plugin,
  ),
  // OVERRIDE
  WikiTableKeysPlugin,
  WikiTableNormalizePlugin,
  // OVERRIDE (750): sums in the footer row
  WikiTableCalcPlugin,
  // OVERRIDE (823): pasted tables with many columns are wide
  WikiTableWidthPlugin,
  // OVERRIDE (824): the custom width of the table's resize handle
  WikiTableCustomWidthPlugin,
  // OVERRIDE (836): left-aligned or centred tables
  WikiTableAlignPlugin,
  ...TocKit,
  ...CalloutKit,
  ...ColumnKit,
  ...VoltoLinkKit,
  ...DateKit,
  ...VoltoMentionKit,

  // Marks
  ...BasicMarksKit,
  ...FontKit,

  // Block Style
  ...BlockAnatomyKit,
  ...ListKit,
  ...AlignKit,
  ...LineHeightKit,
  ...StyleFieldsKit,
  ...BlockWidthKit,

  // Collaboration
  ...SuggestionKit,
  // OVERRIDE comments on tables and code blocks
  // wrap the block's inner container instead of the table body /code.
  discussionPlugin.configure({ render: discussionSlotRender(BlockDiscussion) }),
  voltoCommentPlugin,

  // Editing
  ...WikiSlashKit,
  ...AutoformatKit,
  ...CursorOverlayKit,
  ...WikiDndKit,
  ...ExitBreakKit,
  VoltoClipboardImagePastePlugin,
  VoltoHtmlImagePastePlugin,
  VoltoImageDropPlugin,
  SidebarPlugin,
  TrailingBlockPlugin,

  // Parsers
  ...DocxKit,
  // OVERRIDE: markdown pasted from a code editor (HTML without formatting)
  // is parsed as markdown, see components/WikiTable/pasteFromCodeEditor.ts
  ...withCodeEditorPaste(MarkdownKit),
  // OVERRIDE: CSV text becomes a table (tried before the markdown parser)
  WikiCsvPastePlugin,
  VoltoPasteFormattingPlugin,
  VoltoPastePlainTextPlugin,
  VoltoPasteTitlePlugin,

  // UI
  ...BlockPlaceholderKit,
  ...VoltoFloatingToolbarKit,
];

export type MyEditor = TPlateEditor<Value, (typeof WikiEditorKit)[number]>;

export const useEditor = () => useEditorRef<MyEditor>();
