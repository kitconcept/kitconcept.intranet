import { useEffect, useState } from 'react';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import { collectAncestorPaths } from '../NavigationTree/utils';
import { fetchWorkspacesAt, type Workspace } from './workspaceSearch';

/**
 * Finds the workspace that contains each of the given paths. It asks the
 * server only for these paths and their parents, so the answer does not
 * depend on how much of the workspace list is loaded.
 */
export function useWorkspaceLookup(paths: string[]) {
  const key = [
    ...new Set(
      paths.flatMap((path) => collectAncestorPaths(flattenToAppURL(path))),
    ),
  ]
    .filter((path) => path !== '/')
    .sort()
    .join('\n');
  const [found, setFound] = useState<{ key: string; items: Workspace[] }>({
    key: '',
    items: [],
  });

  useEffect(() => {
    if (!key) return;
    let active = true;
    fetchWorkspacesAt(key.split('\n'))
      .catch(() => [])
      .then((items) => {
        if (active) setFound({ key, items });
      });
    return () => {
      active = false;
    };
  }, [key]);

  /** The innermost workspace at or above the path. */
  const findWorkspace = (path: string): Workspace | undefined => {
    const ancestors = collectAncestorPaths(flattenToAppURL(path));
    return found.items
      .filter((item) => ancestors.includes(item['@id']))
      .sort((a, b) => b['@id'].length - a['@id'].length)[0];
  };

  return { findWorkspace, isLoading: key !== '' && found.key !== key };
}
