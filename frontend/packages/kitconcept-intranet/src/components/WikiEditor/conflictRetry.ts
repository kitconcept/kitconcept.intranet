/**
 * Retries a request that failed with a ZODB ConflictError.
 *
 * Creating an Image saves its first version, which writes Plone's shared
 * `portal_uidgenerator` counter: Images created at the same time conflict
 * on it. Zope retries such a request itself (3 times); when those retries
 * run out, the REST API answers 500 with `type: "ConflictError"`. The
 * transaction was aborted, nothing was created, so trying again is safe.
 * https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 */

/** How often a conflicting request is tried in all. */
export const CONFLICT_ATTEMPTS = 4;

/** Whether `error` is the REST API's answer to a ZODB ConflictError. */
export function isConflictError(error: unknown): boolean {
  const response = (error as { response?: { body?: { type?: unknown } } })
    ?.response;
  return response?.body?.type === 'ConflictError';
}

const pause = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Runs `request`, again after a growing random pause when it fails with a
 * ConflictError, at most `attempts` times in all. Other errors and the last
 * conflict are thrown.
 */
export async function withConflictRetry<T>(
  request: () => Promise<T>,
  {
    attempts = CONFLICT_ATTEMPTS,
    wait = pause,
  }: { attempts?: number; wait?: (ms: number) => Promise<void> } = {},
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await request();
    } catch (error) {
      if (attempt >= attempts || !isConflictError(error)) throw error;
      // 0.25-0.75 s, then 0.5-1.5 s, ...: the conflicting requests spread.
      await wait(2 ** (attempt - 1) * (250 + Math.random() * 500));
    }
  }
}
