/**
 * The message for an image that could not be uploaded.
 *
 * The upload showed the error's `message` to the user. For a server error
 * the browser's HTTP client (superagent) makes that message from the
 * response's status text, and when the status text is empty, as over
 * HTTP/2, from the whole response body: the user saw Plone's JSON error with
 * its traceback, once per image. The user gets a sentence naming the image;
 * the details go to the browser console.
 * https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 */
import React from 'react';
import { toast } from 'react-toastify';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import type { FormatMessage } from './imageUploadProgress';
import { messages } from './messages';

/** What the server answered, for the console: its JSON body when there is one. */
export function uploadErrorDetails(error: unknown): unknown {
  const response = (error as { response?: { body?: unknown; text?: string } })
    ?.response;
  return response?.body ?? response?.text ?? error;
}

export function reportImageUploadError(
  error: unknown,
  file: Pick<File, 'name'>,
  {
    notify = true,
    formatMessage,
  }: { notify?: boolean; formatMessage?: FormatMessage } = {},
) {
  // eslint-disable-next-line no-console
  console.error(`Image upload failed: ${file.name}`, uploadErrorDetails(error));
  if (!notify) return;

  const name = file.name || 'pasted-image';
  toast.error(
    <Toast
      error
      title={
        formatMessage
          ? formatMessage(messages.imageUploadFailedTitle)
          : 'Image not uploaded'
      }
      content={
        formatMessage
          ? formatMessage(messages.imageUploadFailed, { name })
          : `The image “${name}” could not be uploaded.`
      }
    />,
  );
}
