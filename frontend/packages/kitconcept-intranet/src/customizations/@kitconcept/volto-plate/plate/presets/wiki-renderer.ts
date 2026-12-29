/**
 * OVERRIDE wiki-renderer.ts
 * REASON: The wiki has no callouts (work item 916): the callout plugin is
 *         left out, so old callouts render as ordinary text in the view, the
 *         CSV table block and the history diff.
 *         Relative imports are made absolute (shadowed files resolve
 *         relative imports against this package). Everything else is
 *         unchanged.
 * FILE: https://github.com/kitconcept/volto-plate/blob/1.0.0a48/frontend/packages/volto-plate/src/plate/presets/wiki-renderer.ts
 * FILE VERSION: @kitconcept/volto-plate 1.0.0-alpha.48
 * DATE: 2026-12-22
 * TICKET: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/916
 * DEVELOPER: @iRohitSingh, @reekitconcept
 * CHANGELOG:
 *  - Merge volto-plate 1.0.0-alpha.38: register `ViewCommentKit` for
 *    view-mode inline comments. @sneridagh
 *  - Drop the table plugins and options, they are in @plone/plate's table
 *    kit now, and `FindPathCachePlugin`: @plone/plate and volto-plate no
 *    longer look up the path of every element in read-only rendering.
 *    https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/668
 *    @reekitconcept
 */

import { KEYS } from 'platejs';
import type { PlateConfig } from '@plone/plate/types';
import { PloneBlockAdapterRendererPlugin } from '@plone/plate/components/editor/plugins/plone-block-adapter-renderer';
import { wikiBaseEditorKit } from '@kitconcept/volto-plate/plate/kits/wiki-base-kit';

import { TitleRendererBlock } from '@kitconcept/volto-plate/plate/plugins/volto-title-renderer';
import { ViewCommentKit } from '@kitconcept/volto-plate/plate/plugins/view-comment-kit';

const wikiEditorRenderer: PlateConfig = {
  readOnly: true,
  plugins: [
    // OVERRIDE (916)
    ...wikiBaseEditorKit.filter((plugin) => plugin.key !== KEYS.callout),
    ...ViewCommentKit,
    TitleRendererBlock,
    PloneBlockAdapterRendererPlugin,
  ],
};

export default wikiEditorRenderer;
