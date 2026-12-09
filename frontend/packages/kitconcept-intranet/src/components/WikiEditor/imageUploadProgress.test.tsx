import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify';
import {
  runWithConcurrency,
  startImageUploadProgress,
  type FormatMessage,
} from './imageUploadProgress';

vi.mock('react-toastify', () => ({
  toast: {
    info: vi.fn(),
    update: vi.fn(),
    warning: vi.fn(),
    dismiss: vi.fn(),
    isActive: vi.fn(() => true),
  },
}));

const formatMessage: FormatMessage = (descriptor, values) =>
  `${descriptor.id}${values ? ` ${JSON.stringify(values)}` : ''}`;

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('runWithConcurrency', () => {
  it('runs every item, at most `limit` at a time, in order', async () => {
    let running = 0;
    let most = 0;
    const started: number[] = [];

    await runWithConcurrency([1, 2, 3, 4, 5, 6, 7], 3, async (item) => {
      started.push(item);
      running += 1;
      most = Math.max(most, running);
      await tick();
      running -= 1;
    });

    expect(started).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(most).toBe(3);
  });

  it('goes on after a failing item', async () => {
    const done: number[] = [];

    await runWithConcurrency([1, 2, 3, 4], 2, async (item) => {
      if (item === 1) throw new Error('upload failed');
      await tick();
      done.push(item);
    });

    expect(done.sort()).toEqual([2, 3, 4]);
  });

  it('does nothing without items', async () => {
    const worker = vi.fn();
    await runWithConcurrency([], 3, worker);
    expect(worker).not.toHaveBeenCalled();
  });
});

describe('startImageUploadProgress', () => {
  beforeEach(() => {
    vi.mocked(toast.info).mockClear();
    vi.mocked(toast.update).mockClear();
    vi.mocked(toast.warning).mockClear();
    vi.mocked(toast.dismiss).mockClear();
    vi.mocked(toast.isActive).mockReturnValue(true);
    // The end of the uploads is reported in a timeout.
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const lastUpdate = () =>
    vi.mocked(toast.update).mock.calls.at(-1)?.[1] as Record<string, any>;

  it('shows the progress of two or more images and ends with a success', () => {
    const progress = startImageUploadProgress(formatMessage, 3);
    expect(toast.info).toHaveBeenCalledTimes(1);

    progress.step('uploaded');
    progress.step('uploaded');
    expect(lastUpdate().render.props.content).toBe(
      '{done} of {total} done. Please wait before saving. {"done":2,"total":3}',
    );

    progress.step('uploaded');
    progress.finish();
    vi.runAllTimers();
    expect(lastUpdate().type).toBe('success');
    expect(lastUpdate().autoClose).toBe(3000);
    expect(lastUpdate().render.props.content).toContain('{"count":3}');
  });

  it('ends with a warning that counts the failed uploads', () => {
    const progress = startImageUploadProgress(formatMessage, 3);
    progress.step('uploaded');
    progress.step('failed');
    progress.step('failed');
    progress.finish();
    vi.runAllTimers();

    expect(lastUpdate().type).toBe('warning');
    expect(lastUpdate().autoClose).toBe(false);
    expect(lastUpdate().render.props.content).toContain('{"count":2}');
  });

  it('counts the images that are too large apart from the failed ones', () => {
    const progress = startImageUploadProgress(formatMessage, 4);
    progress.step('uploaded');
    progress.step('tooLarge');
    progress.step('failed');
    progress.step('tooLarge');
    progress.finish();
    vi.runAllTimers();

    const content = lastUpdate().render.props.content as string;
    expect(lastUpdate().type).toBe('warning');
    expect(content).toContain('{"count":2,"limit":20}');
    expect(content).toContain('{"count":1}');
  });

  it('counts only the uploaded images in the success message', () => {
    const progress = startImageUploadProgress(formatMessage, 3);
    progress.step('uploaded');
    progress.step('linked');
    progress.step('uploaded');
    progress.finish();
    vi.runAllTimers();

    expect(lastUpdate().type).toBe('success');
    expect(lastUpdate().render.props.content).toContain('{"count":2}');
  });

  it('closes the progress message without a success when nothing was uploaded', () => {
    const progress = startImageUploadProgress(formatMessage, 2);
    progress.step('linked');
    progress.step('linked');
    progress.finish();
    vi.runAllTimers();

    expect(toast.dismiss).toHaveBeenCalledTimes(1);
    expect(lastUpdate().type).toBeUndefined();
  });

  it('closes without a summary when the uploads are cancelled', () => {
    const progress = startImageUploadProgress(formatMessage, 3);
    progress.step('uploaded');
    progress.cancel();
    progress.step('failed');
    progress.finish();
    vi.runAllTimers();

    expect(toast.dismiss).toHaveBeenCalledTimes(1);
    expect(toast.warning).not.toHaveBeenCalled();
    expect(vi.mocked(toast.update).mock.calls).toHaveLength(1);
  });

  it('shows the summary in a new message when the progress message is gone', () => {
    const progress = startImageUploadProgress(formatMessage, 2);
    progress.step('uploaded');
    progress.step('failed');
    vi.mocked(toast.isActive).mockReturnValue(false);
    progress.finish();
    vi.runAllTimers();

    expect(toast.warning).toHaveBeenCalledTimes(1);
  });

  it("doesn't ask to wait with saving when the uploads don't hold it up", () => {
    const progress = startImageUploadProgress(formatMessage, 2, {
      holdsSave: false,
    });
    progress.step('linked');
    expect(lastUpdate().render.props.content).toBe(
      '{done} of {total} done. {"done":1,"total":2}',
    );
  });

  it("can't close the progress message by a click", () => {
    startImageUploadProgress(formatMessage, 2);
    expect(vi.mocked(toast.info).mock.calls[0][1]).toMatchObject({
      closeOnClick: false,
      draggable: false,
    });
  });

  it('shows nothing for one uploaded image', () => {
    const progress = startImageUploadProgress(formatMessage, 1);
    progress.step('uploaded');
    progress.finish();
    vi.runAllTimers();

    expect(toast.info).not.toHaveBeenCalled();
    expect(toast.update).not.toHaveBeenCalled();
    expect(toast.warning).not.toHaveBeenCalled();
  });

  it('warns about one image that could not be uploaded', () => {
    const progress = startImageUploadProgress(formatMessage, 1);
    progress.step('failed');
    progress.finish();
    vi.runAllTimers();

    expect(toast.info).not.toHaveBeenCalled();
    expect(toast.warning).toHaveBeenCalledTimes(1);
  });
});
