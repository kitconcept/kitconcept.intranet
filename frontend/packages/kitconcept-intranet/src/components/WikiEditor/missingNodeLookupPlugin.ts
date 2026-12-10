/**
 * `editor.api.node(path)` for a path without a node answers `undefined`
 * without asking Slate.
 *
 * Plate's `api.node` calls Slate's `Node.get` and catches its error. Slate
 * builds that error's message from the whole document as JSON, so every
 * lookup of a missing path costs a serialisation of the document. Plate's
 * list plugin looks up the next sibling after every inserted node, which
 * during a paste does not exist yet: a 100-page document with 47 images
 * (about 19 MB of image data) blocked the browser for 40 s, the same text
 * without images for 4 s.
 * https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 */
import { createSlatePlugin, NodeApi, PathApi } from 'platejs';

export const MissingNodeLookupPlugin = createSlatePlugin({
  key: 'wikiMissingNodeLookup',
}).overrideEditor(({ editor, api: { node } }) => ({
  api: {
    node(at, nodeOptions) {
      if (
        PathApi.isPath(at) &&
        // With `depth`, Slate answers the ancestor at that depth.
        nodeOptions?.depth === undefined &&
        !NodeApi.has(editor, at)
      ) {
        return undefined;
      }
      return node(at as never, nodeOptions);
    },
  },
}));
