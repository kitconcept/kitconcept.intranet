import { describe, expect, it, vi } from 'vitest';
import { isConflictError, withConflictRetry } from './conflictRetry';

// What Volto's API client rejects with for a ConflictError (superagent).
const conflict = () =>
  Object.assign(new Error('Internal Server Error'), {
    status: 500,
    response: {
      body: { type: 'ConflictError', message: 'database conflict error' },
    },
  });

const otherError = () =>
  Object.assign(new Error('Internal Server Error'), {
    status: 500,
    response: { body: { type: 'KeyError', message: 'image' } },
  });

const noWait = () => Promise.resolve();

describe('isConflictError', () => {
  it('recognises the REST API answer to a ConflictError', () => {
    expect(isConflictError(conflict())).toBe(true);
  });

  it('is false for other errors', () => {
    expect(isConflictError(otherError())).toBe(false);
    expect(isConflictError(new Error('offline'))).toBe(false);
    expect(isConflictError(undefined)).toBe(false);
  });
});

describe('withConflictRetry', () => {
  it('answers what the request answers', async () => {
    const request = vi.fn().mockResolvedValue('created');

    await expect(withConflictRetry(request, { wait: noWait })).resolves.toBe(
      'created',
    );
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('tries again after a conflict', async () => {
    const request = vi
      .fn()
      .mockRejectedValueOnce(conflict())
      .mockRejectedValueOnce(conflict())
      .mockResolvedValue('created');
    const wait = vi.fn<(ms: number) => Promise<void>>(noWait);

    await expect(withConflictRetry(request, { wait })).resolves.toBe('created');
    expect(request).toHaveBeenCalledTimes(3);
    expect(wait).toHaveBeenCalledTimes(2);
    // The pauses grow: 0.25-0.75 s, then 0.5-1.5 s.
    const [[first], [second]] = wait.mock.calls;
    expect(first).toBeGreaterThanOrEqual(250);
    expect(first).toBeLessThanOrEqual(750);
    expect(second).toBeGreaterThanOrEqual(500);
    expect(second).toBeLessThanOrEqual(1500);
  });

  it('gives up after the last attempt with the conflict', async () => {
    const request = vi.fn().mockRejectedValue(conflict());

    await expect(
      withConflictRetry(request, { attempts: 4, wait: noWait }),
    ).rejects.toMatchObject({ response: { body: { type: 'ConflictError' } } });
    expect(request).toHaveBeenCalledTimes(4);
  });

  it("doesn't retry other errors", async () => {
    const request = vi.fn().mockRejectedValue(otherError());

    await expect(withConflictRetry(request, { wait: noWait })).rejects.toThrow(
      'Internal Server Error',
    );
    expect(request).toHaveBeenCalledTimes(1);
  });
});
