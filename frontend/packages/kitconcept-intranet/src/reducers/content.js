import voltoContent from '@plone/volto/reducers/content/content';
import {
  GET_CONTENT,
  UNLOCK_CONTENT,
} from '@plone/volto/constants/ActionTypes';

export default function content(state, action) {
  const next = voltoContent(state, action);
  if (action.subrequest) return next;

  // Volto clears the current page on an unlock error.
  if (action.type === `${UNLOCK_CONTENT}_FAIL`) {
    return { ...next, data: state?.data };
  }

  // Plone can hide the Edit action while another user holds the lock.
  if (
    action.type === `${GET_CONTENT}_SUCCESS` &&
    next.data?.lock?.locked &&
    next.data.lock.stealable &&
    !next.data['@components']?.locking?.can_unlock
  ) {
    return {
      ...next,
      data: { ...next.data, lock: { ...next.data.lock, stealable: false } },
    };
  }
  return next;
}
