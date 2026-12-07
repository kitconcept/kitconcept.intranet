/**
 * Ticket: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/887
 */
import { describe, expect, it } from 'vitest';
import { csvDownloadUrl } from './useCsvRows';

// The test setup's `config.settings`: apiPath http://localhost:8080/Plone,
// publicURL http://localhost:3000.
describe('csvDownloadUrl', () => {
  it('adds the download view to the path of a file', () => {
    expect(csvDownloadUrl('/wiki/data.csv')).toBe(
      '/wiki/data.csv/@@download/file',
    );
  });

  it('drops trailing slashes before adding the download view', () => {
    expect(csvDownloadUrl('/wiki/data.csv//')).toBe(
      '/wiki/data.csv/@@download/file',
    );
  });

  it('flattens an absolute address inside the intranet', () => {
    expect(csvDownloadUrl('http://localhost:8080/Plone/wiki/data.csv')).toBe(
      '/wiki/data.csv/@@download/file',
    );
    expect(csvDownloadUrl('http://localhost:3000/wiki/data.csv')).toBe(
      '/wiki/data.csv/@@download/file',
    );
  });

  it('keeps a path that already is the download address', () => {
    expect(csvDownloadUrl('/wiki/data.csv/@@download/file')).toBe(
      '/wiki/data.csv/@@download/file',
    );
  });

  it('keeps the file name after the download view', () => {
    expect(csvDownloadUrl('/wiki/data.csv/@@download/file/data.csv')).toBe(
      '/wiki/data.csv/@@download/file/data.csv',
    );
  });

  it('drops a trailing slash after the download address', () => {
    expect(csvDownloadUrl('/wiki/data.csv/@@download/file/')).toBe(
      '/wiki/data.csv/@@download/file',
    );
  });

  it('adds the field to a bare download view', () => {
    expect(csvDownloadUrl('/wiki/data.csv/@@download')).toBe(
      '/wiki/data.csv/@@download/file',
    );
    expect(csvDownloadUrl('/wiki/data.csv/@@download/')).toBe(
      '/wiki/data.csv/@@download/file',
    );
    expect(csvDownloadUrl('/wiki/data.csv/@@display-file')).toBe(
      '/wiki/data.csv/@@display-file/file',
    );
  });

  it('looks for the download view in the path only', () => {
    expect(csvDownloadUrl('/wiki/page?next=/x/@@download/file')).toBe(
      '/wiki/page/@@download/file',
    );
    expect(csvDownloadUrl('/wiki/data.csv#@@download/file')).toBe(
      '/wiki/data.csv/@@download/file',
    );
    expect(csvDownloadUrl('/wiki/data.csv/@@download/file?v=2')).toBe(
      '/wiki/data.csv/@@download/file',
    );
  });

  it('keeps a display-file address', () => {
    expect(csvDownloadUrl('/wiki/data.csv/@@display-file/file')).toBe(
      '/wiki/data.csv/@@display-file/file',
    );
  });

  it('flattens an absolute download address', () => {
    // As plone.restapi resolves a stored `resolveuid` link for a visitor
    // who cannot edit the file.
    expect(
      csvDownloadUrl(
        'http://localhost:8080/Plone/wiki/data.csv/@@download/file',
      ),
    ).toBe('/wiki/data.csv/@@download/file');
  });

  it('is null for an address outside the intranet', () => {
    expect(csvDownloadUrl('https://example.org/data.csv')).toBeNull();
    expect(
      csvDownloadUrl('https://example.org/data.csv/@@download/file'),
    ).toBeNull();
  });
});
