import { expect, it } from 'vitest';
import content from './content';

function lockedPage(canUnlock) {
  return content(undefined, {
    type: 'GET_CONTENT_SUCCESS',
    result: {
      title: 'Nachrichten',
      '@components': {
        actions: { object: [] },
        locking: { can_unlock: canUnlock },
      },
      lock: { locked: true, stealable: true, creator: 'a.becker' },
    },
  });
}

it('hides unlock controls and the locking notice for readers', () => {
  expect(lockedPage(false).data.lock.stealable).toBe(false);
});

it('allows unlocking without an Edit action and keeps the page visible', () => {
  const state = lockedPage(true);
  expect(state.data.lock.stealable).toBe(true);
  const next = content(state, {
    type: 'UNLOCK_CONTENT_SUCCESS',
    result: { locked: false },
  });
  expect(next.data.title).toBe('Nachrichten');
  expect(next.data.lock.locked).toBe(false);
});

it('preserves the locked page and reports an unlock failure', () => {
  const state = lockedPage(true);
  const error = { status: 403 };
  const next = content(state, { type: 'UNLOCK_CONTENT_FAIL', error });
  expect(next.data).toBe(state.data);
  expect(next.unlock.error).toBe(error);
});
