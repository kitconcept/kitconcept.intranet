import { afterEach, describe, expect, it } from 'vitest';
import config from '@plone/volto/registry';
import {
  DEFAULT_MAX_IMAGE_SIZE,
  isImageTooLarge,
  maxImageUploadSize,
  toMegabytes,
} from './imageSizeLimit';

const settings = config.settings as { maxFileUploadSize?: number | null };
const original = settings.maxFileUploadSize;

afterEach(() => {
  settings.maxFileUploadSize = original;
});

describe('maxImageUploadSize', () => {
  it('is 20 MB when the site sets no limit', () => {
    settings.maxFileUploadSize = null;
    expect(maxImageUploadSize()).toBe(DEFAULT_MAX_IMAGE_SIZE);
    expect(DEFAULT_MAX_IMAGE_SIZE).toBe(20 * 1024 * 1024);
  });

  it("follows Volto's maxFileUploadSize", () => {
    settings.maxFileUploadSize = 5 * 1024 * 1024;
    expect(maxImageUploadSize()).toBe(5 * 1024 * 1024);
    expect(isImageTooLarge(5 * 1024 * 1024)).toBe(false);
    expect(isImageTooLarge(5 * 1024 * 1024 + 1)).toBe(true);
  });
});

describe('toMegabytes', () => {
  it('rounds to one decimal', () => {
    expect(toMegabytes(20 * 1024 * 1024)).toBe(20);
    expect(toMegabytes(1.26 * 1024 * 1024)).toBe(1.3);
  });
});
