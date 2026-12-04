import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createSlateEditor,
  createSlatePlugin,
  PathApi,
  type SlateEditor,
  type TElement,
} from 'platejs';
import { MissingNodeLookupPlugin } from './missingNodeLookupPlugin';

const paragraph = (text: string): TElement => ({
  type: 'p',
  children: [{ text }],
});

// Like Plate's list plugin: after every inserted node, look at the node
// after it, which during a paste does not exist yet.
const NextSiblingLookupPlugin = createSlatePlugin({
  key: 'testNextSiblingLookup',
}).overrideEditor(({ editor, tf: { apply } }) => ({
  transforms: {
    apply(operation) {
      apply(operation);
      if (operation.type === 'insert_node') {
        editor.api.node(PathApi.next(operation.path));
      }
    },
  },
}));

const createEditor = (plugins: unknown[]) =>
  createSlateEditor({
    plugins: plugins as never,
    value: [paragraph('first')],
  });

/** How often the editor's whole document was serialised to JSON. */
const countDocumentSerialisations = (editor: SlateEditor, run: () => void) => {
  const stringify = vi.spyOn(JSON, 'stringify');
  run();
  const count = stringify.mock.calls.filter(
    ([value]) => value === editor,
  ).length;
  stringify.mockRestore();
  return count;
};

const insertParagraphs = (editor: SlateEditor, count: number) =>
  editor.tf.insertNodes(
    Array.from({ length: count }, (_, i) => paragraph(`paragraph ${i}`)),
    { at: [1] },
  );

afterEach(() => {
  vi.restoreAllMocks();
});

describe('MissingNodeLookupPlugin', () => {
  it('answers a lookup of a missing path without serialising the document', () => {
    const editor = createEditor([MissingNodeLookupPlugin]);
    let entry: unknown = 'not looked up';

    const count = countDocumentSerialisations(editor, () => {
      entry = editor.api.node([5]);
    });

    expect(entry).toBeUndefined();
    expect(count).toBe(0);
  });

  it('still finds nodes that exist', () => {
    const editor = createEditor([MissingNodeLookupPlugin]);

    expect(editor.api.node([0])).toEqual([paragraph('first'), [0]]);
    expect(editor.api.node([0, 0])).toEqual([{ text: 'first' }, [0, 0]]);
  });

  it('keeps the ancestor lookup with a depth', () => {
    const editor = createEditor([MissingNodeLookupPlugin]);

    expect(editor.api.node([0, 0], { depth: 1 })).toEqual([
      paragraph('first'),
      [0],
    ]);
  });

  it('keeps inserted paragraphs from serialising the document', () => {
    const editor = createEditor([
      NextSiblingLookupPlugin,
      MissingNodeLookupPlugin,
    ]);

    const count = countDocumentSerialisations(editor, () =>
      insertParagraphs(editor, 50),
    );

    expect(editor.children).toHaveLength(51);
    expect(count).toBe(0);
  });

  it('is needed: without it every inserted paragraph serialises the document', () => {
    const editor = createEditor([NextSiblingLookupPlugin]);

    const count = countDocumentSerialisations(editor, () =>
      insertParagraphs(editor, 50),
    );

    expect(count).toBeGreaterThanOrEqual(50);
  });
});
