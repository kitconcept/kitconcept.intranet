/**
 * The largest image the Wiki Page editor uploads, from a paste, a drop or
 * the clipboard: Volto's `maxFileUploadSize` when the site sets one, else
 * 20 MB. A larger image is left out with a message.
 * https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 */
import config from '@plone/volto/registry';

export const DEFAULT_MAX_IMAGE_SIZE = 20 * 1024 * 1024;

export function maxImageUploadSize(): number {
  const setting = (config.settings as { maxFileUploadSize?: number | null })
    ?.maxFileUploadSize;
  return setting && setting > 0 ? setting : DEFAULT_MAX_IMAGE_SIZE;
}

export function isImageTooLarge(size: number) {
  return size > maxImageUploadSize();
}

/** A size in MB with at most one decimal, for messages: `{size, number} MB`. */
export function toMegabytes(bytes: number) {
  return Math.round((bytes / 1024 / 1024) * 10) / 10;
}

/** Thrown for a pasted image larger than `maxImageUploadSize()`. */
export class ImageTooLargeError extends Error {
  constructor(readonly size: number) {
    super('Image too large');
    this.name = 'ImageTooLargeError';
  }
}
