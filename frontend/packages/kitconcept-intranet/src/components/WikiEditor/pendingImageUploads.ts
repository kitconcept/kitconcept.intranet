/**
 * The pasted images whose upload hasn't finished. Until then their image
 * blocks show a blob URL of this browser tab, which a saved page must not
 * keep: the form refuses to save while any upload is pending, or while an
 * image block still shows a blob URL (`countUnuploadedImages`).
 * https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 */
let pending = 0;

/** Counts `count` uploads as pending; call the returned function per done. */
export function beginImageUploads(count: number): () => void {
  pending += count;
  let left = count;
  return () => {
    if (left === 0) return;
    left -= 1;
    pending -= 1;
  };
}

export function hasPendingImageUploads() {
  return pending > 0;
}

/**
 * How many image blocks in `value` (form data, at any depth) still show a
 * blob URL: images of this browser tab that were never uploaded, e.g. a
 * failed upload brought back by undo, or an image copied while it was
 * uploading. The form doesn't save them.
 */
export function countUnuploadedImages(value: unknown): number {
  if (Array.isArray(value)) {
    return value.reduce<number>(
      (sum, item) => sum + countUnuploadedImages(item),
      0,
    );
  }
  if (!value || typeof value !== 'object') return 0;
  const node = value as Record<string, unknown>;
  const own =
    node['@type'] === 'plateimage' &&
    typeof node.url === 'string' &&
    node.url.startsWith('blob:')
      ? 1
      : 0;
  return Object.values(node).reduce<number>(
    (sum, item) => sum + countUnuploadedImages(item),
    own,
  );
}
