import type { SlashMenuConfig } from '@plone/plate/components/editor/plugins/slash-menu';
import { KEYS } from 'platejs';

/**
 * The given slash menu without the callout entry: the wiki has no callouts
 * (work item 916). A group that is left without entries goes away.
 */
export const slashMenuWithoutCallouts = (
  menu: SlashMenuConfig,
): SlashMenuConfig => ({
  ...menu,
  extendGroups: (groups, editor, context) =>
    (menu.extendGroups?.(groups, editor, context) ?? groups)
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => item.value !== KEYS.callout),
      }))
      .filter((group) => group.items.length > 0),
});
