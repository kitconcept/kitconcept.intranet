/**
 * OVERRIDE storedValue.ts
 * REASON: The history diff compares the versions as the page view shows
 *         them: table rows hold cells only (`cleanTableRows`, see the shadow
 *         of `PlateEditorRenderer.tsx`). A workaround for Plate, until it is
 *         fixed there.
 * FILE: https://github.com/kitconcept/volto-plate/blob/wiki-tables/frontend/packages/volto-plate/src/components/PlateDiff/storedValue.ts
 * FILE VERSION: @kitconcept/volto-plate, unreleased `wiki-tables` branch
 *         after 1.0.0-alpha.48 (set the tag and the version on its release)
 * DATE: 2026-12-22
 * TICKET: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/668
 * DEVELOPER: @reekitconcept
 */
import type { Value } from 'platejs';
import { cleanTableRows } from '@kitconcept/intranet/components/WikiTable/wikiTableNormalizePlugin';

export const storedValue = (value: Value): Value => cleanTableRows(value);
