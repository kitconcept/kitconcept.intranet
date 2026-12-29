/**
 * OVERRIDE wiki-editor.ts
 * REASON: Two workarounds for Plate, until they are fixed there:
 *         - `MissingNodeLookupPlugin`: a lookup of a missing path doesn't
 *           serialise the whole document (Plate's list plugin made large
 *           pastes take 40 s, work item 893);
 *         - `WikiTableNormalizePlugin`: table rows hold cells only (work item
 *           655).
 *         The wiki has no callouts (work item 916): the callout plugin and
 *         the callout entry of the slash menu are left out of volto-plate's
 *         kit.
 *         Relative imports are made absolute (shadowed files resolve
 *         relative imports against this package). Everything else is
 *         unchanged.
 * FILE: https://github.com/kitconcept/volto-plate/blob/1.0.0a48/frontend/packages/volto-plate/src/plate/presets/wiki-editor.ts
 * FILE VERSION: @kitconcept/volto-plate 1.0.0-alpha.48
 * DATE: 2026-12-17
 * TICKET: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/668
 * DEVELOPER: @reekitconcept
 */

import { KEYS } from 'platejs';
import type { PlateConfig } from '@plone/plate/types';
import {
  PloneBlockAdapterPlugin,
  PloneBlockKeyboardPlugin,
} from '@plone/plate/components/editor/plugins/plone-block-adapter';
import { WikiEditorKit } from '@kitconcept/volto-plate/plate/kits/wiki-editor-kit';
import { slashMenu } from '@kitconcept/volto-plate/plate/wiki/slash-menu';
import { PlaywrightPlugin } from '@platejs/playwright';
import { VoltoTitleBlock } from '@kitconcept/volto-plate/plate/plugins/volto-title';
import { MissingNodeLookupPlugin } from '@kitconcept/intranet/components/WikiEditor/missingNodeLookupPlugin';
import { slashMenuWithoutCallouts } from '@kitconcept/intranet/components/WikiEditor/slashMenuWithoutCallouts';
import { WikiTableNormalizePlugin } from '@kitconcept/intranet/components/WikiTable/wikiTableNormalizePlugin';

// OVERRIDE (916): no callout plugin, no callout entry in the slash menu.
// `extend` keeps the other options of the slash plugin, `configure` drops
// them.
const WikiEditorKitWithoutCallouts = WikiEditorKit.filter(
  (plugin) => plugin.key !== KEYS.callout,
).map((plugin) =>
  plugin.key === KEYS.slashCommand
    ? plugin.extend(() => ({
        options: { menu: slashMenuWithoutCallouts(slashMenu) },
      }))
    : plugin,
);

const wikiEditorPreset: PlateConfig = {
  plugins: [
    // OVERRIDE
    MissingNodeLookupPlugin,
    PloneBlockKeyboardPlugin,
    ...WikiEditorKitWithoutCallouts,
    // OVERRIDE
    WikiTableNormalizePlugin,
    VoltoTitleBlock,
    PloneBlockAdapterPlugin,
    // Include Playwright plugin only during e2e tests
    ...(typeof window !== 'undefined'
      ? [PlaywrightPlugin.configure({ enabled: true })]
      : []),
  ],
};

export default wikiEditorPreset;
