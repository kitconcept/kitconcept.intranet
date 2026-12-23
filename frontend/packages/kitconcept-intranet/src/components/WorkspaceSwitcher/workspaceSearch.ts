import Api from '@plone/volto/helpers/Api/Api';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';

export type Workspace = { '@id': string; title: string };

/** Workspaces requested at once, by the shared list and by "Load more". */
export const WORKSPACE_BATCH_SIZE = 50;

export const WORKSPACE_LIST_QUERY = {
  portal_type: 'Workspace',
  sort_on: 'sortable_title',
  b_size: WORKSPACE_BATCH_SIZE,
};

type SearchResponse = { items: Workspace[]; items_total: number };

/**
 * Turns what the user typed into a query for the `Title` text index: every
 * word must be the start of a word in the title. Everything else is dropped,
 * because quotes, parentheses or a leading dash are query syntax there.
 */
export function toTitleQuery(input: string): string {
  const words = input.normalize('NFC').match(/[\p{L}\p{M}\p{N}_]+/gu) ?? [];
  return words.map((word) => `${word}*`).join(' ');
}

async function search(params: URLSearchParams): Promise<SearchResponse> {
  const response: SearchResponse = await (new Api() as any).get(
    `/@search?${params}`,
  );
  return {
    items: response.items.map((item) => ({
      ...item,
      '@id': flattenToAppURL(item['@id']),
    })),
    items_total: response.items_total,
  };
}

/** One batch of the workspaces the user can view, optionally by title. */
export function fetchWorkspaces(titleQuery: string, start: number) {
  const params = new URLSearchParams({
    portal_type: WORKSPACE_LIST_QUERY.portal_type,
    sort_on: WORKSPACE_LIST_QUERY.sort_on,
    b_size: String(WORKSPACE_BATCH_SIZE),
    b_start: String(start),
  });
  if (titleQuery) params.set('Title', titleQuery);
  return search(params);
}

/** The workspaces among exactly these paths. */
export async function fetchWorkspacesAt(paths: string[]) {
  const params = new URLSearchParams({
    portal_type: WORKSPACE_LIST_QUERY.portal_type,
    'path.depth': '0',
    b_size: String(paths.length),
  });
  paths.forEach((path) => params.append('path.query:list', path));
  return (await search(params)).items;
}
