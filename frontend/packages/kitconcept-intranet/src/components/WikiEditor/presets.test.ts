/**
 * The shadows of volto-plate's presets register the workarounds for Plate. A
 * missing one shows only as a slow page or a frozen paste, so nothing else
 * would fail. They also leave callouts out of the wiki.
 *
 * Every other plugin is a stand-in with the name of its import: the real kits
 * are the whole editor, and not what these shadows change. The slash plugins
 * are the real ones, with volto-plate's menu: the shadow changes their menu.
 */
import { describe, expect, it, vi } from 'vitest';
import { KEYS } from 'platejs';
import { createPlateEditor } from 'platejs/react';
import type {
  SlashMenuConfig,
  SlashMenuGroup,
} from '@plone/plate/components/editor/plugins/slash-menu';
import wikiEditorPreset from '../../customizations/@kitconcept/volto-plate/plate/presets/wiki-editor';
import wikiEditorRenderer from '../../customizations/@kitconcept/volto-plate/plate/presets/wiki-renderer';

vi.mock('@platejs/playwright', () => ({
  PlaywrightPlugin: { configure: () => ({ key: 'PlaywrightPlugin' }) },
}));
vi.mock('@plone/plate/components/editor/plugins/plone-block-adapter', () => ({
  PloneBlockAdapterPlugin: { key: 'PloneBlockAdapterPlugin' },
  PloneBlockKeyboardPlugin: { key: 'PloneBlockKeyboardPlugin' },
}));
vi.mock(
  '@plone/plate/components/editor/plugins/plone-block-adapter-renderer',
  () => ({
    PloneBlockAdapterRendererPlugin: { key: 'PloneBlockAdapterRendererPlugin' },
  }),
);
vi.mock('@kitconcept/volto-plate/plate/kits/wiki-editor-kit', async () => {
  const { createSlashKit } = await import(
    '@plone/plate/components/editor/plugins/slash-kit'
  );
  const { slashMenu } = await import(
    '@kitconcept/volto-plate/plate/wiki/slash-menu'
  );
  return {
    WikiEditorKit: [
      { key: 'WikiEditorKit' },
      { key: 'callout' },
      { key: 'dnd' },
      ...createSlashKit({ menu: slashMenu }),
    ],
  };
});
vi.mock('@kitconcept/volto-plate/plate/kits/wiki-base-kit', () => ({
  wikiBaseEditorKit: [{ key: 'wikiBaseEditorKit' }, { key: 'callout' }],
}));
vi.mock('@kitconcept/volto-plate/plate/plugins/volto-title', () => ({
  VoltoTitleBlock: { key: 'VoltoTitleBlock' },
}));
vi.mock('@kitconcept/volto-plate/plate/plugins/volto-title-renderer', () => ({
  TitleRendererBlock: { key: 'TitleRendererBlock' },
}));
vi.mock('@kitconcept/volto-plate/plate/plugins/view-comment-kit', () => ({
  ViewCommentKit: [{ key: 'ViewCommentKit' }],
}));

const keysOf = ({ plugins }: { plugins: readonly unknown[] }) =>
  plugins.map((plugin) => (plugin as { key: string }).key);

describe('the presets of the wiki', () => {
  it('editor: the missing node lookup first, the table rows after the kit, no callouts', () => {
    expect(keysOf(wikiEditorPreset)).toEqual([
      'wikiMissingNodeLookup',
      'PloneBlockKeyboardPlugin',
      'WikiEditorKit',
      'dnd',
      'slash_command',
      'slash_input',
      'wikiTableNormalize',
      'VoltoTitleBlock',
      'PloneBlockAdapterPlugin',
      'PlaywrightPlugin',
    ]);
  });

  it('editor: the slash menu has no callout entry and keeps its other options', () => {
    const slashPlugins = (plugins: readonly unknown[]) =>
      plugins.filter((plugin) =>
        [KEYS.slashCommand, KEYS.slashInput].includes(
          (plugin as { key: string }).key as never,
        ),
      );
    const optionsOf = (plugins: readonly unknown[]) =>
      createPlateEditor({
        plugins: slashPlugins(plugins) as never,
      }).getOptions({ key: KEYS.slashCommand } as never) as {
        menu: SlashMenuConfig;
        trigger: string;
        triggerQuery: unknown;
      };
    const options = optionsOf(wikiEditorPreset.plugins!);

    const entry = (value: string) => ({
      icon: null,
      value,
      onSelect: () => {},
    });
    const groups: SlashMenuGroup[] = [
      {
        group: 'Text blocks',
        items: [entry('p'), entry(KEYS.callout), entry(KEYS.toggle)],
      },
      { group: 'Advanced blocks', items: [entry(KEYS.table)] },
    ];
    const values = options.menu.extendGroups!(groups, {} as never, {
      hasTitleBlock: true,
    }).map((group) => group.items.map((item) => item.value));
    // volto-plate's menu, without the callout entry
    expect(values).toEqual([
      ['p', 'block_plateimage'],
      [KEYS.table, 'block_csvtable', 'code_drawing'],
    ]);

    expect(options.trigger).toBe('/');
    expect(typeof options.triggerQuery).toBe('function');
  });

  it('view: no callouts', () => {
    expect(keysOf(wikiEditorRenderer)).toEqual([
      'wikiBaseEditorKit',
      'ViewCommentKit',
      'TitleRendererBlock',
      'PloneBlockAdapterRendererPlugin',
    ]);
  });
});
