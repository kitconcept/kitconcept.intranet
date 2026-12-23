import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import type { SearchItem } from './useNavigationTree';
import { collectAncestorPaths } from './utils';
import { useWorkspaceSwitcher } from './useWorkspaceSwitcher';

export type ActiveWorkspace = Pick<SearchItem, '@id' | 'title'>;

type ContentState = {
  content: {
    data?:
      | (ActiveWorkspace & {
          '@type': string;
          '@components'?: {
            inherit?: {
              'kitconcept.plate.workspace'?: { from?: ActiveWorkspace };
            };
          };
        })
      | null;
  };
};

export function useActiveWorkspace() {
  const location = useLocation();
  const currentPath = flattenToAppURL(location.pathname);
  const { workspaces, isLoading } = useWorkspaceSwitcher();
  const content = useSelector((state: ContentState) => state.content.data);

  const ancestorPaths = collectAncestorPaths(currentPath);
  const listedWorkspace = workspaces.find((ws) =>
    ancestorPaths.includes(flattenToAppURL(ws['@id'])),
  );

  // The list only has the first batch of workspaces, so the current one can be
  // missing from it. The content knows the workspace it is in; right after
  // creating a workspace, its `inherit` component is not expanded yet.
  const contentWorkspace =
    content?.['@components']?.inherit?.['kitconcept.plate.workspace']?.from ??
    (content?.['@type'] === 'Workspace' ? content : undefined);

  const activeWorkspace: ActiveWorkspace | undefined =
    listedWorkspace ?? contentWorkspace;

  return { workspaces, activeWorkspace, isLoading };
}
