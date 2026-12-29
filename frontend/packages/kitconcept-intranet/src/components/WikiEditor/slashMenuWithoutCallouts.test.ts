import { describe, expect, it } from 'vitest';
import { KEYS } from 'platejs';
import type {
  SlashMenuConfig,
  SlashMenuGroup,
} from '@plone/plate/components/editor/plugins/slash-menu';
import { slashMenuWithoutCallouts } from './slashMenuWithoutCallouts';

const item = (value: string) => ({
  icon: null,
  value,
  onSelect: () => {},
});

const groups: SlashMenuGroup[] = [
  { group: 'Text blocks', items: [item('p'), item(KEYS.callout)] },
  { group: 'Only callouts', items: [item(KEYS.callout)] },
  { group: 'Advanced blocks', items: [item(KEYS.table)] },
];

const resolve = (menu: SlashMenuConfig) =>
  slashMenuWithoutCallouts(menu).extendGroups!(groups, {} as never, {
    hasTitleBlock: true,
  }).map((group) => [group.group, group.items.map((entry) => entry.value)]);

describe('slashMenuWithoutCallouts', () => {
  it('removes the callout entry and the groups it leaves empty', () => {
    expect(resolve({})).toEqual([
      ['Text blocks', ['p']],
      ['Advanced blocks', [KEYS.table]],
    ]);
  });

  it('removes a callout entry that the menu itself adds', () => {
    const menu: SlashMenuConfig = {
      extendGroups: (given) => [
        ...given.filter((group) => group.group !== 'Advanced blocks'),
        { group: 'Added', items: [item(KEYS.callout), item('date')] },
      ],
    };
    expect(resolve(menu)).toEqual([
      ['Text blocks', ['p']],
      ['Added', ['date']],
    ]);
  });

  it('keeps the other settings of the menu', () => {
    const getGroups = () => groups;
    expect(slashMenuWithoutCallouts({ getGroups }).getGroups).toBe(getGroups);
  });
});
