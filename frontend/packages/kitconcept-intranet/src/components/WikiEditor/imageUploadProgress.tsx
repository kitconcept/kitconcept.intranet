/**
 * The uploads of a paste with images: one after the other, one message with
 * the progress, and one summary of the images that were left out, instead of
 * all uploads at once and one message per failed image.
 * https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 */
import React from 'react';
import type { MessageDescriptor } from 'react-intl';
import { toast } from 'react-toastify';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import { messages } from './messages';
import { maxImageUploadSize, toMegabytes } from './imageSizeLimit';

/**
 * How many images of a paste upload at the same time: one. Every new Image
 * writes Plone's shared uid counter, so uploads at the same time conflict
 * with each other (see `conflictRetry.ts`); parallel uploads also take
 * several of the server's few worker threads and were not faster.
 */
export const IMAGE_UPLOAD_CONCURRENCY = 1;

/**
 * Runs `worker` for every item, at most `limit` at a time, in order. An
 * item whose worker fails doesn't stop the others.
 */
export async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  let next = 0;
  const lane = async () => {
    while (next < items.length) {
      const item = items[next++];
      try {
        await worker(item);
      } catch {
        // The worker reports its own failures.
      }
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, lane),
  );
}

export type FormatMessage = (
  descriptor: MessageDescriptor,
  values?: Record<string, string | number>,
) => string;

/**
 * What became of a pasted image: uploaded as Image content, kept as it was
 * pasted (an image of another site that can't be fetched stays a link),
 * not uploaded, or too large to upload.
 */
export type ImageUploadOutcome = 'uploaded' | 'linked' | 'failed' | 'tooLarge';

export type ImageUploadProgress = {
  step: (outcome: ImageUploadOutcome) => void;
  finish: () => void;
  /** The editor closed before the uploads ended: no summary. */
  cancel: () => void;
};

let progressCount = 0;

/**
 * The message for the uploads of one paste: their progress while there
 * are two or more, at the end a summary of the images that were left out.
 */
export function startImageUploadProgress(
  formatMessage: FormatMessage | null,
  total: number,
  /** Whether the form waits for these uploads before it saves. */
  { holdsSave = true }: { holdsSave?: boolean } = {},
): ImageUploadProgress {
  const counts: Record<ImageUploadOutcome, number> = {
    uploaded: 0,
    linked: 0,
    failed: 0,
    tooLarge: 0,
  };
  if (!formatMessage) {
    return {
      step: (outcome) => (counts[outcome] += 1),
      finish: () => {},
      cancel: () => {},
    };
  }

  const toastId = `wiki-image-upload-${++progressCount}`;
  const showProgress = total > 1;
  const progress = () => (
    <Toast
      info
      title={formatMessage(messages.imagesUploading)}
      content={formatMessage(
        holdsSave
          ? messages.imagesUploadingProgress
          : messages.imagesUploadingCount,
        {
          done:
            counts.uploaded + counts.linked + counts.failed + counts.tooLarge,
          total,
        },
      )}
    />
  );

  if (showProgress) {
    // Not closed by a click or a drag: its summary replaces it at the end.
    toast.info(progress(), {
      toastId,
      autoClose: false,
      closeButton: false,
      closeOnClick: false,
      draggable: false,
    } as never);
  }

  let cancelled = false;
  // react-toastify applies `toast.update` in a timeout: dismiss after the
  // updates already scheduled, or one of them shows the toast again.
  const dismiss = () => setTimeout(() => toast.dismiss(toastId), 0);

  return {
    cancel() {
      cancelled = true;
      if (showProgress) dismiss();
    },
    step(outcome) {
      if (cancelled) return;
      counts[outcome] += 1;
      if (showProgress) toast.update(toastId, { render: progress() });
    },
    finish() {
      if (cancelled) return;
      const failures = counts.failed + counts.tooLarge;
      // After the progress updates already scheduled (see `dismiss`): only
      // then does `isActive` tell whether the progress message is still
      // there to take the result.
      setTimeout(() => {
        const progressShown = showProgress && toast.isActive(toastId);
        if (failures === 0) {
          if (!progressShown) return;
          // Nothing was uploaded (all images stay links): no success message.
          if (counts.uploaded === 0) {
            toast.dismiss(toastId);
            return;
          }
          toast.update(toastId, {
            type: 'success',
            autoClose: 3000,
            closeButton: true,
            render: (
              <Toast
                success
                content={formatMessage(messages.imagesUploaded, {
                  count: counts.uploaded,
                })}
              />
            ),
          } as never);
          return;
        }

        const summary = (
          <Toast
            warning
            title={formatMessage(messages.imagesLeftOut)}
            content={[
              counts.tooLarge > 0 &&
                formatMessage(messages.imagesTooLarge, {
                  count: counts.tooLarge,
                  limit: toMegabytes(maxImageUploadSize()),
                }),
              counts.failed > 0 &&
                formatMessage(messages.imagesNotUploaded, {
                  count: counts.failed,
                }),
            ]
              .filter(Boolean)
              .join(' ')}
          />
        );
        if (progressShown) {
          toast.update(toastId, {
            type: 'warning',
            autoClose: false,
            closeButton: true,
            render: summary,
          } as never);
        } else {
          toast.warning(summary, { autoClose: false });
        }
      }, 0);
    },
  };
}
