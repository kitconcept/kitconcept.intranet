import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Button, MenuTrigger } from '@plone/components';
import WorkspaceSwitcherMenu from './WorkspaceSwitcherMenu';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@plone/volto/helpers/Api/Api', () => ({
  default: class {
    get = get;
  },
}));
vi.mock('@plone/volto/helpers/Url/Url', () => ({
  flattenToAppURL: (url: string) => url,
}));

const workspaces = [
  { '@id': '/alpha', title: 'Alpha' },
  { '@id': '/beta', title: 'Beta' },
];

function renderMenu(
  props: Partial<Parameters<typeof WorkspaceSwitcherMenu>[0]>,
) {
  render(
    <IntlProvider locale="en">
      <MenuTrigger>
        <Button>Open</Button>
        <WorkspaceSwitcherMenu
          workspaces={workspaces}
          total={workspaces.length}
          isLoading={false}
          selectedId={null}
          showPortal
          portalTitle="All workspaces"
          {...props}
        />
      </MenuTrigger>
    </IntlProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Open' }));
}

describe('WorkspaceSwitcherMenu', () => {
  it('filters workspaces by search and keeps the portal row', async () => {
    renderMenu({ onSelect: vi.fn() });
    fireEvent.change(await screen.findByRole('searchbox'), {
      target: { value: 'bet' },
    });
    expect(screen.queryByRole('menuitem', { name: 'Alpha' })).toBeNull();
    expect(screen.getByRole('menuitem', { name: 'Beta' })).toBeTruthy();
    expect(
      screen.getByRole('menuitem', { name: 'All workspaces' }),
    ).toBeTruthy();
    expect(screen.getByText('Workspaces · 1 match')).toBeTruthy();
  });

  it('reports the selected workspace, and null for the portal row', async () => {
    const onSelect = vi.fn();
    renderMenu({ onSelect });
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Alpha' }));
    expect(onSelect).toHaveBeenLastCalledWith(workspaces[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    fireEvent.click(
      await screen.findByRole('menuitem', { name: 'All workspaces' }),
    );
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });

  it('shows the portal row description', async () => {
    renderMenu({
      portalTitle: 'Everywhere',
      portalDescription: 'Search in all areas',
      onSelect: vi.fn(),
    });
    await screen.findByRole('menuitem', { name: /Everywhere/ });
    expect(screen.getByText('Search in all areas')).toBeTruthy();
  });

  it('hides the portal row when showPortal is false', async () => {
    renderMenu({ showPortal: false });
    await screen.findByRole('menuitem', { name: 'Alpha' });
    expect(
      screen.queryByRole('menuitem', { name: 'All workspaces' }),
    ).toBeNull();
    expect(
      screen.getByRole('menuitem', { name: 'Alpha' }).getAttribute('href'),
    ).toBe('/alpha');
  });

  it('marks the selected workspace', async () => {
    renderMenu({ selectedId: '/beta', onSelect: vi.fn() });
    const beta = await screen.findByRole('menuitem', { name: 'Beta' });
    expect(beta.className).toContain('is-active');
    const alpha = screen.getByRole('menuitem', { name: 'Alpha' });
    expect(alpha.className).not.toContain('is-active');
    expect(
      screen.getByRole('menuitem', { name: 'All workspaces' }).className,
    ).not.toContain('is-active');
  });

  it('lets isPortalSelected override the portal checkmark', async () => {
    renderMenu({ isPortalSelected: false, onSelect: vi.fn() });
    const portal = await screen.findByRole('menuitem', {
      name: 'All workspaces',
    });
    expect(portal.className).not.toContain('is-active');
  });

  it('uses the given aria-label for the menu', async () => {
    renderMenu({ ariaLabel: 'Workspace', onSelect: vi.fn() });
    expect((await screen.findByRole('menu')).getAttribute('aria-label')).toBe(
      'Workspace',
    );
  });

  it('shows loading instead of the empty state while loading', async () => {
    renderMenu({ workspaces: [], isLoading: true, onSelect: vi.fn() });
    expect(await screen.findByText('Loading…')).toBeTruthy();
    expect(screen.queryByText('No workspace found')).toBeNull();
  });

  it('shows no-match state when the search filters everything out', async () => {
    renderMenu({ onSelect: vi.fn() });
    fireEvent.change(await screen.findByRole('searchbox'), {
      target: { value: 'zzz' },
    });
    expect(screen.getByText('No workspace found')).toBeTruthy();
  });
});

describe('WorkspaceSwitcherMenu with more than one batch of workspaces', () => {
  const all = Array.from({ length: 120 }, (_, index) => ({
    '@id': `/team-${index + 1}`,
    title: `Team ${index + 1}`,
  }));
  const lastRequest = () =>
    new URLSearchParams(get.mock.lastCall?.[0].split('?')[1]);

  beforeEach(() => {
    get.mockReset();
    get.mockImplementation(async (url: string) => {
      const params = new URLSearchParams(url.split('?')[1]);
      const word = params.get('Title')?.split(' ').pop()?.replace('*', '');
      const matches = word
        ? all.filter((item) => item.title.split(' ')[1].startsWith(word))
        : all;
      const start = Number(params.get('b_start'));
      return {
        items: matches.slice(start, start + 50),
        items_total: matches.length,
      };
    });
  });

  const open = (onSelect = vi.fn()) => {
    renderMenu({ workspaces: all.slice(0, 50), total: all.length, onSelect });
    return onSelect;
  };

  it('appends the next batches with "Load more" and stays open', async () => {
    const onSelect = open();
    expect(await screen.findByText('All workspaces · 120')).toBeTruthy();
    expect(get).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Load more' }));
    await screen.findByRole('menuitem', { name: 'Team 100' });
    expect(lastRequest().get('b_start')).toBe('50');
    expect(screen.getByRole('menuitem', { name: 'Team 1' })).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Load more' }));
    const last = await screen.findByRole('menuitem', { name: 'Team 120' });
    expect(lastRequest().get('b_start')).toBe('100');
    expect(screen.queryByRole('menuitem', { name: 'Load more' })).toBeNull();
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(last);
    expect(onSelect).toHaveBeenLastCalledWith(all[119]);
  });

  it('finds a workspace beyond the first 100 on the server', async () => {
    const onSelect = open();
    fireEvent.change(await screen.findByRole('searchbox'), {
      target: { value: 'team "(120)' },
    });
    // Not "No workspace found" while the server is still searching.
    expect(screen.getByText('Loading…')).toBeTruthy();
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Team 120' }));
    expect(lastRequest().get('Title')).toBe('team* 120*');
    expect(get).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenLastCalledWith(all[119]);
  });

  it('ignores the answer to an outdated search', async () => {
    open();
    const search = await screen.findByRole('searchbox');
    let answerFirst: (value: unknown) => void = () => {};
    get.mockImplementationOnce(
      () => new Promise((resolve) => (answerFirst = resolve)),
    );
    fireEvent.change(search, { target: { value: '119' } });
    await waitFor(() => expect(get).toHaveBeenCalledTimes(1));
    fireEvent.change(search, { target: { value: '120' } });
    await screen.findByRole('menuitem', { name: 'Team 120' });
    await act(async () => answerFirst({ items: [all[118]], items_total: 1 }));
    expect(screen.queryByRole('menuitem', { name: 'Team 119' })).toBeNull();
    expect(screen.getByRole('menuitem', { name: 'Team 120' })).toBeTruthy();
  });

  it('can retry "Load more" after an error', async () => {
    open();
    get.mockRejectedValueOnce(new Error('offline'));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Load more' }));
    await screen.findByText('Something went wrong');
    fireEvent.click(screen.getByRole('menuitem', { name: 'Load more' }));
    await screen.findByRole('menuitem', { name: 'Team 100' });
    expect(screen.queryByText('Something went wrong')).toBeNull();
  });
});
