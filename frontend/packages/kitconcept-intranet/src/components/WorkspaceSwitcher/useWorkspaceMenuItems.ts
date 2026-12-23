import { useCallback, useEffect, useRef, useState } from 'react';
import { useFilter } from 'react-aria-components';
import {
  fetchWorkspaces,
  toTitleQuery,
  type Workspace,
} from './workspaceSearch';

const SEARCH_DELAY = 300;

interface Batches {
  /** Title query these results belong to; '' for the unfiltered list. */
  term: string;
  items: Workspace[];
  /** Raw number of results fetched, i.e. where the next batch starts. */
  fetched: number;
  total: number;
}

const NO_BATCHES: Batches = { term: '', items: [], fetched: 0, total: 0 };

function uniqueById(items: Workspace[]) {
  return [...new Map(items.map((item) => [item['@id'], item])).values()];
}

/**
 * Rows of the workspace menu. It starts from the shared first batch and loads
 * more only when asked to. While that first batch is all there is, typing
 * filters it in the browser; otherwise the server searches all workspaces.
 */
export function useWorkspaceMenuItems(
  workspaces: Workspace[],
  total: number,
  query: string,
) {
  const { contains } = useFilter({ sensitivity: 'base' });
  const [batches, setBatches] = useState<Batches>(NO_BATCHES);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const lastRequest = useRef(0);

  const more = batches.term === '' ? batches : NO_BATCHES;
  const listed = uniqueById([...workspaces, ...more.items]);
  const listedCount = workspaces.length + more.fetched;
  const isComplete = listedCount >= total;
  const term = isComplete ? '' : toTitleQuery(query);
  const hasResults = term !== '' && batches.term === term;

  const load = useCallback(async (titleQuery: string, start: number) => {
    const request = ++lastRequest.current;
    setStatus('loading');
    try {
      const response = await fetchWorkspaces(titleQuery, start);
      if (request !== lastRequest.current) return;
      setBatches((previous) => {
        const kept =
          start > 0 && previous.term === titleQuery ? previous : NO_BATCHES;
        return {
          term: titleQuery,
          items: uniqueById([...kept.items, ...response.items]),
          fetched: kept.fetched + response.items.length,
          total: response.items_total,
        };
      });
      setStatus('idle');
    } catch {
      if (request === lastRequest.current) setStatus('error');
    }
  }, []);

  useEffect(() => {
    // Whatever is still loading belongs to the previous term.
    lastRequest.current++;
    setStatus('idle');
    if (!term) return;
    const timer = setTimeout(() => load(term, 0), SEARCH_DELAY);
    return () => clearTimeout(timer);
  }, [term, load]);

  useEffect(
    () => () => {
      lastRequest.current++;
    },
    [],
  );

  const isError = status === 'error';
  if (hasResults) {
    return {
      items: batches.items,
      count: batches.total,
      hasMore: batches.fetched < batches.total,
      isLoading: status === 'loading',
      isError,
      loadMore: () => load(term, batches.fetched),
    };
  }
  // Until the server answers, show the matches that are already here.
  const items = query
    ? listed.filter((item) => contains(item.title ?? '', query))
    : listed;
  return {
    items,
    count: query ? items.length : Math.max(total, items.length),
    hasMore: !query && !isComplete,
    isLoading: status === 'loading' || (term !== '' && !isError),
    isError,
    loadMore: () => load('', listedCount),
  };
}
