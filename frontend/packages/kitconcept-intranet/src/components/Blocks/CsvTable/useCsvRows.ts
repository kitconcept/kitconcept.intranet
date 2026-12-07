/**
 * Loads the CSV file of a CSV table block.
 *
 * The file is fetched through the frontend's own download route
 * (`…/@@download/file`), which forwards the visitor's login to the
 * backend, so a file the visitor may see in the intranet can be shown.
 * Only files inside the intranet are loaded. The file is read again every
 * time the block is rendered (no cache), so the table always shows the
 * current file.
 *
 * Ticket: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/751
 */
import { useEffect, useState } from 'react';
import { flattenToAppURL, isInternalURL } from '@plone/volto/helpers/Url/Url';

import { parseCsvFile } from './csvRows';

export type CsvState =
  /** No file chosen yet. */
  | { status: 'empty' }
  /** The address points outside the intranet. */
  | { status: 'external' }
  | { status: 'loading' }
  /** The file could not be loaded (HTTP status) or holds no rows. */
  | { status: 'error'; reason: 'request' | 'empty'; detail?: string }
  | { status: 'ready'; rows: string[][]; key: number };

/** A download view of a file field, bare at the end or with the field. */
const DOWNLOAD_VIEW = /\/@@(download|display-file)(\/|$)/;

/**
 * The download address of a file inside the intranet, or `null`.
 *
 * `url` is the address of the File, or already one of its download
 * addresses (`…/@@download/file`, possibly followed by the file name), as
 * a pasted download link or the address plone.restapi resolves the stored
 * `resolveuid` link to for a visitor who cannot edit the File. A download
 * address is used as it is, a bare `…/@@download` gets the field `file`
 * (the frontend forwards only `@@download/*` to the backend); any other
 * address gets `/@@download/file`. Query and fragment are dropped.
 *
 * Ticket: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/887
 */
export function csvDownloadUrl(url: string): string | null {
  if (!isInternalURL(url)) return null;
  const path = flattenToAppURL(url)
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '');
  const view = path.match(DOWNLOAD_VIEW);
  if (!view) {
    return `${path}/@@download/file`;
  } else if (view[2]) {
    return path;
  } else {
    return `${path}/file`;
  }
}

export function useCsvRows(url: string | undefined): CsvState {
  const [state, setState] = useState<CsvState>({ status: 'loading' });

  useEffect(() => {
    if (!url) {
      setState({ status: 'empty' });
      return;
    }
    const downloadUrl = csvDownloadUrl(url);
    if (!downloadUrl) {
      setState({ status: 'external' });
      return;
    }
    const controller = new AbortController();
    const key = Date.now();
    setState({ status: 'loading' });
    fetch(downloadUrl, {
      cache: 'no-store',
      credentials: 'same-origin',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          setState({
            status: 'error',
            reason: 'request',
            detail: `${response.status}`,
          });
          return;
        }
        const rows = parseCsvFile(await response.text());
        setState(
          rows
            ? { status: 'ready', rows, key }
            : { status: 'error', reason: 'empty' },
        );
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: 'error',
          reason: 'request',
          detail: error instanceof Error ? error.message : undefined,
        });
      });
    return () => controller.abort();
  }, [url]);

  return state;
}
