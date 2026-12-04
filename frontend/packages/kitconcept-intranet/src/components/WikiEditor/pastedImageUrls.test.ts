import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createImageUrl,
  dataUrlToBlob,
  hexToBytes,
  revokeImageUrl,
  toImageUrl,
} from './pastedImageUrls';
import {
  beginImageUploads,
  countUnuploadedImages,
  hasPendingImageUploads,
} from './pendingImageUploads';

const readBytes = (blob: Blob) =>
  new Promise<number[]>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve([...new Uint8Array(reader.result as ArrayBuffer)]);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });

describe('hexToBytes', () => {
  it('turns pairs of hex digits into bytes', () => {
    expect([...hexToBytes('89504e47ff00')]).toEqual([
      0x89, 0x50, 0x4e, 0x47, 0xff, 0x00,
    ]);
  });
});

describe('dataUrlToBlob', () => {
  it('decodes base64 data with its type', async () => {
    const blob = dataUrlToBlob('data:image/png;base64,iVBORw==');
    expect(blob?.type).toBe('image/png');
    expect(await readBytes(blob as Blob)).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it('decodes base64 data with parameters and line breaks', async () => {
    const blob = dataUrlToBlob('data:image/jpeg;name=a.jpg;base64,/9j/\n4A==');
    expect(blob?.type).toBe('image/jpeg');
    expect(await readBytes(blob as Blob)).toEqual([0xff, 0xd8, 0xff, 0xe0]);
  });

  it('decodes percent-encoded data', async () => {
    const blob = dataUrlToBlob('data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E');
    expect(blob?.type).toBe('image/svg+xml');
    expect(blob?.size).toBe('<svg/>'.length);
  });

  it('answers null for other URLs and malformed data', () => {
    expect(dataUrlToBlob('https://example.com/a.png')).toBeNull();
    expect(dataUrlToBlob('data:image/png;base64,***')).toBeNull();
  });
});

describe('toImageUrl and revokeImageUrl', () => {
  let counter = 0;

  beforeEach(() => {
    counter = 0;
    URL.createObjectURL = vi.fn(() => `blob:test/${++counter}`);
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('makes a blob URL for an image data URL', () => {
    expect(toImageUrl('data:image/png;base64,iVBORw==')).toBe('blob:test/1');
  });

  it('keeps other URLs', () => {
    for (const src of [
      'https://example.com/a.png',
      '/page/image.png',
      'file:///tmp/a.png',
      'data:text/plain;base64,aGVsbG8=',
    ]) {
      expect(toImageUrl(src)).toBe(src);
    }
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('revokes only the blob URLs it made, once', () => {
    const url = createImageUrl(new Blob(['x']));
    revokeImageUrl('blob:elsewhere/1');
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();

    revokeImageUrl(url);
    revokeImageUrl(url);
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(url);
  });
});

describe('pending image uploads', () => {
  it('are pending until each one is done', () => {
    expect(hasPendingImageUploads()).toBe(false);
    const first = beginImageUploads(2);
    const second = beginImageUploads(1);
    expect(hasPendingImageUploads()).toBe(true);

    first();
    second();
    expect(hasPendingImageUploads()).toBe(true);

    first();
    expect(hasPendingImageUploads()).toBe(false);
  });

  it('count each batch at most as often as it has uploads', () => {
    const done = beginImageUploads(1);
    done();
    done();
    const other = beginImageUploads(1);
    expect(hasPendingImageUploads()).toBe(true);
    other();
    expect(hasPendingImageUploads()).toBe(false);
  });
});

describe('countUnuploadedImages', () => {
  const image = (url: string) => ({
    type: 'ploneBlock',
    '@type': 'plateimage',
    url,
    children: [{ text: '' }],
  });

  it('counts the image blocks that still show a blob URL, at any depth', () => {
    const blocks = {
      __somersault__: {
        '@type': '__somersault__',
        value: [
          image('blob:http://localhost:3000/1'),
          image('/page/image.png'),
          {
            type: 'table',
            children: [
              {
                type: 'tr',
                children: [
                  { type: 'td', children: [image('blob:http://localhost/2')] },
                ],
              },
            ],
          },
        ],
      },
    };
    expect(countUnuploadedImages(blocks)).toBe(2);
  });

  it('ignores text and other blocks that mention a blob URL', () => {
    expect(
      countUnuploadedImages([
        { type: 'p', children: [{ text: 'blob:http://localhost/1' }] },
        { type: 'a', url: 'blob:http://localhost/2', children: [] },
      ]),
    ).toBe(0);
    expect(countUnuploadedImages(undefined)).toBe(0);
  });
});
