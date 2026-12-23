import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import type { SearchItem } from './useNavigationTree';
import { collectAncestorPaths } from './utils';
import { useWorkspaceSwitcher } from './useWorkspaceSwitcher';

export function useActiveWorkspace() {
  const location = useLocation();
  const currentPath = flattenToAppURL(location.pathname);
  const { workspaces, isLoading } = useWorkspaceSwitcher();

  const content = useSelector(
    (state: { content: { data?: SearchItem } }) => state.content.data,
  );

  if (content?.['@type'] === 'Workspace') {
    return { workspaces, activeWorkspace: content, isLoading };
  }

  const ancestorPaths = collectAncestorPaths(currentPath);
  const activeWorkspace = workspaces.find((ws) =>
    ancestorPaths.includes(flattenToAppURL(ws['@id'])),
  );

  return { workspaces, activeWorkspace, isLoading };
}
