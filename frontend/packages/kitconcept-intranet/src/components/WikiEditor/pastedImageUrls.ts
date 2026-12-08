/**
 * Pasted images travel through the editor as blob URLs, not base64 data
 * URLs: a pasted document with 47 photos put about 19 MB of base64 text into
 * the editor value (and into the HTML parser, the undo history and every
 * change of the form) until the images were uploaded.
 * https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 */

/** The bytes of a hexadecimal string, like the picture data of an RTF. */
export function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length >> 1);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/** The file a data URL holds, or `null` when it isn't a data URL. */
export function dataUrlToBlob(dataUrl: string): Blob | null {
  const match = /^data:([^;,]*)((?:;[^;,]*)*?)(;base64)?,(.*)$/is.exec(dataUrl);
  if (!match) return null;

  const [, type, , base64, data] = match;
  try {
    if (!base64) {
      return new Blob([decodeURIComponent(data)], { type });
    }
    const binary = atob(data.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type });
  } catch {
    // Malformed data: the image stays a data URL.
    return null;
  }
}

// The blob URLs made here, so only those are revoked.
const createdUrls = new Set<string>();

export function createImageUrl(blob: Blob): string {
  const url = URL.createObjectURL(blob);
  createdUrls.add(url);
  return url;
}

/** A blob URL for an image data URL; other URLs stay as they are. */
export function toImageUrl(src: string): string {
  const blob = /^data:image\//i.test(src) ? dataUrlToBlob(src) : null;
  return blob ? createImageUrl(blob) : src;
}

/** Frees the file of a blob URL made by `createImageUrl`. */
export function revokeImageUrl(url: string) {
  if (!createdUrls.delete(url)) return;
  URL.revokeObjectURL(url);
}
