import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchContent } from '@plone/volto/actions/search/search';
import { WORKSPACE_LIST_QUERY } from '../WorkspaceSwitcher/workspaceSearch';
import type { SearchItem } from './useNavigationTree';

const WORKSPACE_SWITCHER_SUBREQUEST = 'nav-tree-workspace-switcher';

/**
 * The first batch of workspaces, shared by all workspace menus. The menu loads
 * the rest on demand (see useWorkspaceMenuItems); don't look up a certain
 * workspace in this list, use useWorkspaceLookup for that.
 */
export function useWorkspaceSwitcher(options?: { enabled?: boolean }) {
  const dispatch = useDispatch();
  // enabled=false defers the fetch (e.g. the search dialog only needs
  // the list once it is opened); the redux subrequest is shared, so a
  // list already fetched by another consumer is reused as-is.
  const enabled = options?.enabled ?? true;

  useEffect(() => {
    if (!enabled) {
      return;
    }
    dispatch(
      searchContent('/', WORKSPACE_LIST_QUERY, WORKSPACE_SWITCHER_SUBREQUEST),
    );
  }, [dispatch, enabled]);

  const subrequest = useSelector(
    (state: any) => state.search?.subrequests?.[WORKSPACE_SWITCHER_SUBREQUEST],
  );

  return {
    workspaces: (subrequest?.items ?? []) as SearchItem[],
    /** Number of workspaces the user can view, not only the ones listed. */
    total: (subrequest?.total ?? 0) as number,
    isLoading: !!subrequest?.loading,
  };
}
