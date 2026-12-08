/**
 * OVERRIDE volto-html-image-paste.tsx
 * REASON: Pasted images are uploaded one after the other with one
 *         progress message, too large images are left out with a message, and
 *         images travel as blob URLs instead of base64 data URLs.
 *         Relative imports are made absolute (shadowed files resolve
 *         relative imports against this package).
 * FILE: https://github.com/kitconcept/volto-plate/blob/1.0.0a40/frontend/packages/volto-plate/src/plate/plugins/volto-html-image-paste.tsx
 * FILE VERSION: @kitconcept/volto-plate 1.0.0-alpha.40
 * DATE: 2026-12-03
 * TICKET: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 * DEVELOPER: @reekitconcept
 * CHANGELOG:
 *  - A pasted data URL image becomes a blob URL; the upload frees it. The
 *    pending uploads are counted, the form doesn't save while one is
 *    pending. @reekitconcept
 *  - The images of a paste upload through a queue, with one progress
 *    message and one summary of the failed uploads instead of a message
 *    per failure. @reekitconcept
 *  - An image larger than the limit (`maxImageUploadSize`) is left out, the
 *    progress message counts it. @reekitconcept
 *  - The images upload one at a time: uploads at the same time conflict on
 *    Plone's uid counter. @reekitconcept
 *  - An image that occurs several times in a paste gets one blob URL and is
 *    uploaded once. @reekitconcept
 *  - Only images with a blob URL count as pending for the form; an image
 *    of another site that doesn't load within 20 s stays a link; the
 *    progress message counts the uploads only (not images of this site)
 *    and its success message the images that were uploaded. @reekitconcept
 *  - When the editor closes during the uploads, the images that are left
 *    are not uploaded (also one whose data was still loading) and the
 *    progress message closes at once, without a summary. @reekitconcept
 */
import * as React from 'react';
import { useDispatch } from 'react-redux';
// OVERRIDE (893)
import { useIntl } from 'react-intl';

import { PLONE_BLOCK_TYPE } from '@plone/helpers';
import { getContent } from '@plone/volto/actions/content/content';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import {
  ElementApi,
  KEYS,
  type Descendant,
  type Operation,
  type Path,
  type PluginConfig,
  type TElement,
} from 'platejs';
import {
  createTPlatePlugin,
  type PlateEditor,
  useEditorRef,
} from 'platejs/react';

import {
  toPlateImageBlockData,
  type CreateContentResponse,
  type PlateImageBlockData,
} from '@kitconcept/volto-plate/plate/plugins/volto-clipboard-image-paste-helpers';
import {
  embedRtfPictures,
  getPastedImageContentPath,
  getPastedImageFileName,
  getPastedImageSourceKind,
  liftPastedImages,
  PASTED_IMAGE_TYPE,
  replacePastedImages,
} from '@kitconcept/volto-plate/plate/plugins/volto-html-image-paste-helpers';
import {
  VoltoImageUploadBridge,
  type VoltoImageUploadOptions,
} from '@kitconcept/volto-plate/plate/plugins/volto-image-upload';
// OVERRIDE (893)
import {
  revokeImageUrl,
  toImageUrl,
} from '@kitconcept/intranet/components/WikiEditor/pastedImageUrls';
import { beginImageUploads } from '@kitconcept/intranet/components/WikiEditor/pendingImageUploads';
import {
  IMAGE_UPLOAD_CONCURRENCY,
  runWithConcurrency,
  startImageUploadProgress,
  type FormatMessage,
  type ImageUploadOutcome,
  type ImageUploadProgress,
} from '@kitconcept/intranet/components/WikiEditor/imageUploadProgress';
import {
  ImageTooLargeError,
  isImageTooLarge,
} from '@kitconcept/intranet/components/WikiEditor/imageSizeLimit';

const HTML_IMAGE_PASTE_PLUGIN_KEY = 'volto-html-image-paste';

// OVERRIDE (893): how long an image of another site may take to load
const EXTERNAL_IMAGE_TIMEOUT = 20_000;

type VoltoHtmlImagePasteOptions = VoltoImageUploadOptions & {
  getVoltoContent: ((path: string) => Promise<CreateContentResponse>) | null;
  // OVERRIDE (893): for the progress message of the uploads
  formatMessage: FormatMessage | null;
};

/** `undefined` keeps the image block as pasted, `null` removes it. */
type ImageResolution = Partial<PlateImageBlockData> | null | undefined;

type ImageBlockElement = TElement & PlateImageBlockData & { '@type': string };

// OVERRIDE (893): the editors whose bridge is mounted; a paste's uploads
// stop when its editor closes (Cancel, another page)
const openEditors = new WeakSet<object>();
// OVERRIDE (893): the progress messages of an editor's running pastes,
// closed with the editor
const editorProgress = new WeakMap<object, Set<ImageUploadProgress>>();

function HtmlImagePasteBridge() {
  const dispatch = useDispatch();
  const editor = useEditorRef();
  // OVERRIDE (893)
  const intl = useIntl();

  React.useEffect(() => {
    openEditors.add(editor);
    return () => {
      openEditors.delete(editor);
      editorProgress.get(editor)?.forEach((progress) => progress.cancel());
    };
  }, [editor]);

  React.useEffect(() => {
    editor.setOption(
      VoltoHtmlImagePastePlugin,
      'formatMessage',
      (descriptor, values) => intl.formatMessage(descriptor, values),
    );
    return () => {
      editor.setOption(VoltoHtmlImagePastePlugin, 'formatMessage', null);
    };
  }, [editor, intl]);

  React.useEffect(() => {
    editor.setOption(
      VoltoHtmlImagePastePlugin,
      'getVoltoContent',
      async (path: string) => {
        const response = await dispatch(
          getContent(path, null, `${HTML_IMAGE_PASTE_PLUGIN_KEY}-${path}`),
        );

        return (response?.data ?? response) as CreateContentResponse;
      },
    );

    return () => {
      editor.setOption(VoltoHtmlImagePastePlugin, 'getVoltoContent', null);
    };
  }, [dispatch, editor]);

  return (
    <VoltoImageUploadBridge
      plugin={VoltoHtmlImagePastePlugin as any}
      requestPrefix={HTML_IMAGE_PASTE_PLUGIN_KEY}
    />
  );
}

/** The URL the image block shows until the pasted image is resolved. */
function getInitialUrl(src: string) {
  return getPastedImageSourceKind(src) === 'internal'
    ? flattenToAppURL(src)
    : src;
}

async function uploadImageSource(editor: PlateEditor, src: string) {
  const uploadVoltoImage = editor.getOption(
    VoltoHtmlImagePastePlugin,
    'uploadVoltoImage',
  );
  if (!uploadVoltoImage) return undefined;

  // OVERRIDE (893): an image of another site that doesn't answer stays a
  // link instead of holding up the uploads after it
  const blob = await (
    await fetch(
      src,
      getPastedImageSourceKind(src) === 'external'
        ? { signal: AbortSignal.timeout(EXTERNAL_IMAGE_TIMEOUT) }
        : undefined,
    )
  ).blob();
  if (!blob.type.startsWith('image/')) return undefined;
  // OVERRIDE (893): the progress message counts the images that are too
  // large
  if (isImageTooLarge(blob.size)) throw new ImageTooLargeError(blob.size);

  // OVERRIDE (893): the editor closed while the image loaded: no upload,
  // its Image would belong to no page
  if (!openEditors.has(editor)) return undefined;

  const file = new File([blob], getPastedImageFileName(src, blob.type), {
    type: blob.type,
  });

  // OVERRIDE (893): the progress message sums up the failed uploads
  return await uploadVoltoImage(file, { notify: false });
}

/**
 * Turns a pasted image into the data of its image block: images that travel
 * with the clipboard and images of other sites are uploaded as Image content,
 * images of this site point at their Image content.
 */
async function resolveImageSource(
  editor: PlateEditor,
  src: string,
): Promise<ImageResolution> {
  switch (getPastedImageSourceKind(src)) {
    case 'embedded':
      try {
        // A failed upload has already been reported. Don't keep the image
        // data in the page.
        // OVERRIDE (893): nor an image that wasn't uploaded, its blob URL
        // lives only in this browser tab
        return (await uploadImageSource(editor, src)) ?? null;
      } catch (error) {
        // OVERRIDE (893)
        if (error instanceof ImageTooLargeError) throw error;
        return null;
      }
    case 'external':
      try {
        return await uploadImageSource(editor, src);
      } catch {
        // The site doesn't allow fetching the image (CORS): link to it.
        return undefined;
      }
    case 'internal': {
      const path = getPastedImageContentPath(src);
      const getVoltoContent = editor.getOption(
        VoltoHtmlImagePastePlugin,
        'getVoltoContent',
      );

      try {
        const content = await getVoltoContent?.(path);
        return content?.image
          ? toPlateImageBlockData(content, { name: '' })
          : undefined;
      } catch {
        return undefined;
      }
    }
    default:
      return null;
  }
}

type HistoryBatch = { operations: Operation[] };

const isPastedImageBlock = (node: unknown, url: string) =>
  ElementApi.isElement(node) &&
  node.type === PLONE_BLOCK_TYPE &&
  node['@type'] === 'plateimage' &&
  node.url === url;

/**
 * Gives the image blocks showing `url` their resolved data in the undo
 * history too, so undoing and redoing the paste brings them back resolved.
 */
function patchImageHistory(
  editor: PlateEditor,
  url: string,
  resolution: Partial<PlateImageBlockData>,
) {
  const history = (
    editor as unknown as {
      history?: { redos: HistoryBatch[]; undos: HistoryBatch[] };
    }
  ).history;
  if (!history) return;

  // Returns the node itself when nothing in it changes.
  const patch = (node: Descendant): Descendant => {
    if (!ElementApi.isElement(node)) return node;
    if (isPastedImageBlock(node, url)) {
      return {
        ...node,
        ...resolution,
        alt: (node as ImageBlockElement).alt || resolution.alt || '',
      };
    }

    const children = node.children.map(patch);
    return children.some((child, index) => child !== node.children[index])
      ? { ...node, children }
      : node;
  };

  for (const batch of [...history.undos, ...history.redos]) {
    batch.operations = batch.operations.map((operation) => {
      if (
        operation.type !== 'insert_node' &&
        operation.type !== 'remove_node'
      ) {
        return operation;
      }
      const node = patch(operation.node);
      return node === operation.node ? operation : { ...operation, node };
    });
  }
}

/** Applies the resolution to every pasted image block showing `url`. */
function applyImageResolution(
  editor: PlateEditor,
  url: string,
  resolution: ImageResolution,
) {
  if (resolution === undefined) return;

  const entries = Array.from(
    editor.api.nodes<ImageBlockElement>({
      at: [],
      match: (node) => isPastedImageBlock(node, url),
    }),
  ).reverse() as [ImageBlockElement, Path][];

  if (resolution === null) {
    // Last first, so removing a block doesn't move the next ones.
    editor.tf.withoutNormalizing(() => {
      for (const [, path] of entries) editor.tf.removeNodes({ at: path });
    });
    return;
  }

  // The resolved data completes the paste: it isn't a step of its own to
  // undo, which would bring the pasted image data back into the page.
  editor.tf.withoutSaving(() => {
    editor.tf.withoutNormalizing(() => {
      for (const [node, path] of entries) {
        editor.tf.setNodes(
          { ...resolution, alt: node.alt || resolution.alt || '' },
          { at: path },
        );
      }
    });
  });
  patchImageHistory(editor, url, resolution);
}

async function resolvePastedImages(editor: PlateEditor, sources: string[]) {
  const kinds = new Map(
    sources.map((src) => [src, getPastedImageSourceKind(src)]),
  );
  // OVERRIDE (893): the images with a blob URL first, which the form waits
  // for, then images of other sites, which may be slow to load
  const unique = [...kinds.keys()].sort(
    (a, b) =>
      Number(kinds.get(a) !== 'embedded') - Number(kinds.get(b) !== 'embedded'),
  );
  // OVERRIDE (893): the form doesn't save while an image with a blob URL
  // (an image that travels with the clipboard) is pending
  const embedded = unique.filter((src) => kinds.get(src) === 'embedded');
  const done = beginImageUploads(embedded.length);
  // OVERRIDE (893): one upload at a time, with one progress message for the
  // images that are uploaded (images of this site only get their data)
  const progress = startImageUploadProgress(
    editor.getOptions(VoltoHtmlImagePastePlugin).formatMessage,
    unique.filter((src) => kinds.get(src) !== 'internal').length,
    // "Please wait before saving" only when the form waits for them
    { holdsSave: embedded.length > 0 },
  );
  const running = editorProgress.get(editor) ?? new Set<ImageUploadProgress>();
  editorProgress.set(editor, running.add(progress));
  // OVERRIDE (893): the editor closed (Cancel, another page): the images
  // that are left are not uploaded, and nothing is reported
  const isEditorOpen = () => openEditors.has(editor);
  await runWithConcurrency(unique, IMAGE_UPLOAD_CONCURRENCY, async (src) => {
    const kind = kinds.get(src);
    let outcome: ImageUploadOutcome = 'failed';
    try {
      if (!isEditorOpen()) {
        progress.cancel();
        return;
      }
      let resolution: ImageResolution;
      try {
        resolution = await resolveImageSource(editor, src);
      } catch (error) {
        if (!(error instanceof ImageTooLargeError)) throw error;
        resolution = null;
        outcome = 'tooLarge';
      }
      applyImageResolution(editor, getInitialUrl(src), resolution);
      // OVERRIDE (893): the image shows its uploaded content now. An image
      // that is removed keeps its file: undo brings its block back.
      if (resolution) revokeImageUrl(src);
      if (resolution !== null) outcome = resolution ? 'uploaded' : 'linked';
    } finally {
      if (kind === 'embedded') done();
      if (kind !== 'internal') progress.step(outcome);
    }
  });
  running.delete(progress);
  if (isEditorOpen()) progress.finish();
  else progress.cancel();
}

/**
 * Pasted HTML, from a web page, Word or LibreOffice, keeps its images as
 * image blocks. Each `<img>` becomes an inline element while the HTML is
 * deserialized, which is then moved out of its block (to the top level, or
 * to its table cell) and turned into an image block. The images are then uploaded in the background.
 */
export const VoltoHtmlImagePastePlugin = createTPlatePlugin<
  PluginConfig<typeof PASTED_IMAGE_TYPE, VoltoHtmlImagePasteOptions>
>({
  key: PASTED_IMAGE_TYPE,
  node: {
    isElement: true,
    isInline: true,
    isVoid: true,
  },
  parsers: {
    html: {
      deserializer: {
        rules: [{ validNodeName: 'IMG' }],
        query: ({ element }) => !!element.getAttribute('src'),
        parse: ({ element }) => ({
          type: PASTED_IMAGE_TYPE,
          alt: element.getAttribute('alt') ?? '',
          src: element.getAttribute('src') ?? '',
        }),
      },
    },
  },
  inject: {
    plugins: {
      [KEYS.html]: {
        parser: {
          transformData: ({ data, dataTransfer }) =>
            embedRtfPictures(data, dataTransfer.getData('text/rtf')),
          transformFragment: ({ editor, fragment }) => {
            const sources: string[] = [];
            // OVERRIDE (893): one blob URL per pasted data URL, so an image
            // that occurs several times is uploaded once
            const imageUrls = new Map<string, string>();
            const lifted = replacePastedImages(
              liftPastedImages(fragment, (element) =>
                editor.api.isVoid(element),
              ),
              (image) => {
                // OVERRIDE (893): a blob URL instead of a base64 data URL
                // (Word's images, which `DocxPlugin` turns into data URLs)
                const pasted = image.src.startsWith('//')
                  ? `${window.location.protocol}${image.src}`
                  : image.src;
                const src = imageUrls.get(pasted) ?? toImageUrl(pasted);
                imageUrls.set(pasted, src);
                // Images the browser can't load, like Word's `file://` ones
                // without image data on the clipboard, are dropped.
                if (getPastedImageSourceKind(src) === 'unsupported') {
                  return null;
                }
                sources.push(src);

                return editor.api.create.block({
                  type: PLONE_BLOCK_TYPE,
                  '@type': 'plateimage',
                  align: 'center',
                  alt: image.alt,
                  size: 'l',
                  url: getInitialUrl(src),
                });
              },
            );

            if (sources.length > 0) {
              // Runs once the fragment is inserted.
              void resolvePastedImages(editor as PlateEditor, sources);
            }

            return lifted;
          },
        },
      },
    },
  },
  options: {
    getVoltoContent: null,
    // OVERRIDE (893)
    formatMessage: null,
    uploadVoltoImage: null,
  },
  render: {
    afterEditable: HtmlImagePasteBridge,
  },
});
