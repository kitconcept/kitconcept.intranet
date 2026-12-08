/**
 * OVERRIDE volto-image-upload.tsx
 * REASON: Size limit for uploaded images with a message, and uploads
 *         without a message of their own for the HTML paste.
 *         Relative imports are made absolute (shadowed files resolve
 *         relative imports against this package).
 * FILE: https://github.com/kitconcept/volto-plate/blob/1.0.0a40/frontend/packages/volto-plate/src/plate/plugins/volto-image-upload.tsx
 * FILE VERSION: @kitconcept/volto-plate 1.0.0-alpha.40
 * DATE: 2026-12-03
 * TICKET: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 * DEVELOPER: @reekitconcept
 * CHANGELOG:
 *  - `uploadVoltoImageFile` and the bridge's `uploadVoltoImage` take
 *    `{ notify: false }`: no message for a failed upload. @reekitconcept
 *  - An image larger than the limit (`maxImageUploadSize`) isn't uploaded,
 *    with a message naming it. @reekitconcept
 *  - An upload that fails with a ZODB ConflictError is tried again
 *    (`withConflictRetry`). @reekitconcept
 *  - A failed upload shows "The image … could not be uploaded." instead of
 *    the error's message (the server's traceback over HTTP/2); the details
 *    go to the console. @reekitconcept
 */
import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';

import { PLONE_BLOCK_TYPE } from '@plone/helpers';
import { createContent } from '@plone/volto/actions/content/content';
import { NodeApi, PathApi } from 'platejs';
import { type PlateEditor, useEditorRef } from 'platejs/react';
import { toast } from 'react-toastify';
// OVERRIDE (893)
import { useIntl } from 'react-intl';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import type { FormatMessage } from '@kitconcept/intranet/components/WikiEditor/imageUploadProgress';
import {
  isImageTooLarge,
  maxImageUploadSize,
  toMegabytes,
} from '@kitconcept/intranet/components/WikiEditor/imageSizeLimit';
import { messages } from '@kitconcept/intranet/components/WikiEditor/messages';
import { withConflictRetry } from '@kitconcept/intranet/components/WikiEditor/conflictRetry';
import { reportImageUploadError } from '@kitconcept/intranet/components/WikiEditor/imageUploadError';

import {
  buildImageCreateContentPayload,
  getImageUploadTarget,
  toPlateImageBlockData,
  type CreateContentResponse,
  type PlateImageBlockData,
} from '@kitconcept/volto-plate/plate/plugins/volto-clipboard-image-paste-helpers';

// OVERRIDE (893): `notify: false` leaves the message about a failed upload
// to the caller (the HTML paste sums up its failures in one message)
// and `formatMessage` translates the message about a too large image
export type UploadVoltoImageOptions = {
  notify?: boolean;
  formatMessage?: FormatMessage;
};

export type VoltoImageUploadOptions = {
  uploadVoltoImage:
    | ((
        file: File,
        options?: UploadVoltoImageOptions,
      ) => Promise<PlateImageBlockData | null>)
    | null;
};

type UploadBridgePlugin = {
  key?: string;
};

async function readFileAsDataURL(file: File): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () =>
      reject(reader.error ?? new Error('Could not read dropped image'));

    reader.readAsDataURL(file);
  });
}

export async function uploadVoltoImageFile(
  dispatch: any,
  contextUrl: string,
  isFolderish: boolean,
  file: File,
  requestPrefix: string,
  // OVERRIDE (893)
  { notify = true, formatMessage }: UploadVoltoImageOptions = {},
) {
  // OVERRIDE (893): images larger than the limit aren't uploaded
  if (isImageTooLarge(file.size)) {
    if (notify && formatMessage) {
      toast.error(
        <Toast
          error
          title={formatMessage(messages.imageTooLargeTitle)}
          content={formatMessage(messages.imageTooLarge, {
            name: file.name,
            size: toMegabytes(file.size),
            limit: toMegabytes(maxImageUploadSize()),
          })}
        />,
      );
    }
    return null;
  }

  try {
    const dataUrl = await readFileAsDataURL(file);
    const payload = buildImageCreateContentPayload(file, dataUrl);
    // OVERRIDE (893): Images created at the same time can conflict on
    // Plone's uid counter; the request is tried again
    const response = await withConflictRetry<any>(() =>
      dispatch(
        createContent(
          getImageUploadTarget(
            contextUrl,
            isFolderish,
            window.location.pathname,
          ),
          payload,
          `${requestPrefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        ),
      ),
    );
    const createdItem = (response?.data ?? response) as CreateContentResponse;

    return toPlateImageBlockData(createdItem, file);
  } catch (error) {
    // OVERRIDE (893): a sentence naming the image, not the error's message
    // (over HTTP/2 that is the server's whole JSON error with its
    // traceback); the details go to the console
    reportImageUploadError(error, file, { notify, formatMessage });
    return null;
  }
}

export async function insertVoltoImageBlocks(
  editor: PlateEditor,
  files: File[],
  uploadVoltoImage: NonNullable<VoltoImageUploadOptions['uploadVoltoImage']>,
) {
  const imageFiles = files.filter((file) => file.type.startsWith('image/'));

  if (imageFiles.length === 0) return false;

  let insertAt: number[] | undefined;
  const ancestor = editor.api.block({ highest: true });

  if (ancestor) {
    const [node, path] = ancestor;

    if (NodeApi.string(node).length === 0) {
      editor.tf.removeNodes({ at: path });
      insertAt = path;
    }
  }

  let inserted = false;

  for (const file of imageFiles) {
    const blockData = await uploadVoltoImage(file);

    if (!blockData) continue;

    editor.tf.insertNodes(
      editor.api.create.block({
        type: PLONE_BLOCK_TYPE,
        '@type': 'plateimage',
        ...blockData,
      }),
      insertAt
        ? {
            at: insertAt,
            nextBlock: false,
            select: true,
          }
        : {
            nextBlock: false,
            select: true,
          },
    );

    if (insertAt) {
      insertAt = PathApi.next(insertAt);
    }

    inserted = true;
  }

  return inserted;
}

export function VoltoImageUploadBridge({
  plugin,
  requestPrefix,
}: {
  plugin: UploadBridgePlugin;
  requestPrefix: string;
}) {
  const dispatch = useDispatch();
  const editor = useEditorRef();
  const location = useLocation();
  const isFolderish = useSelector((state: any) =>
    Boolean(state.content?.data?.is_folderish),
  );
  // OVERRIDE (893)
  const intl = useIntl();

  React.useEffect(() => {
    editor.setOption(
      plugin,
      'uploadVoltoImage',
      // OVERRIDE (893): options
      (file: File, options?: UploadVoltoImageOptions) =>
        uploadVoltoImageFile(
          dispatch,
          location.pathname,
          isFolderish,
          file,
          requestPrefix,
          {
            formatMessage: (descriptor, values) =>
              intl.formatMessage(descriptor, values),
            ...options,
          },
        ),
    );

    return () => {
      editor.setOption(plugin, 'uploadVoltoImage', null);
    };
  }, [
    dispatch,
    editor,
    intl,
    isFolderish,
    location.pathname,
    plugin,
    requestPrefix,
  ]);

  return null;
}
