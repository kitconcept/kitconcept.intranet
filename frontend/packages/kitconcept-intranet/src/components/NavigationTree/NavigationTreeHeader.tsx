import { useIntl } from 'react-intl';
import { Button, MenuTrigger } from '@plone/components';
import { ChevrondownIcon } from '@plone/components/Icons';
import { messages } from './messages';
import type { ActiveWorkspace } from './useActiveWorkspace';
import type { SearchItem } from './useNavigationTree';
import WorkspaceSwitcherMenu from '../WorkspaceSwitcher/WorkspaceSwitcherMenu';
import { useWorkspaceSwitcher } from './useWorkspaceSwitcher';
import {
  avatarToneClass,
  getInitials,
} from '@kitconcept/volto-plate/helpers/avatar';

interface NavigationTreeHeaderProps {
  siteTitle: string;
  workspaces: SearchItem[];
  activeWorkspace: ActiveWorkspace | undefined;
  isWorkspacesLoading: boolean;
}

export function NavigationTreeHeader({
  siteTitle,
  workspaces,
  activeWorkspace,
  isWorkspacesLoading,
}: NavigationTreeHeaderProps) {
  const intl = useIntl();
  // Only reads the shared list; useActiveWorkspace fetches it.
  const { total } = useWorkspaceSwitcher({ enabled: false });
  const activeTitle = activeWorkspace ? activeWorkspace.title : siteTitle;
  const activeInitial = getInitials(activeTitle || 'S');

  return (
    <MenuTrigger>
      <Button className="navigation-tree-header">
        <div
          className={`nav-tree-site-logo ${avatarToneClass(activeTitle || activeInitial)}`}
          aria-hidden
        >
          {activeInitial}
        </div>
        <div className="nav-tree-site-info">
          <span className="nav-tree-site-label">
            {intl.formatMessage(
              activeWorkspace ? messages.workspaceLabel : messages.portalLabel,
            )}
          </span>
          <span className="nav-tree-site-title" title={activeTitle}>
            {activeTitle}
          </span>
        </div>
        <ChevrondownIcon aria-hidden className="nav-tree-switcher-chevron" />
      </Button>
      <WorkspaceSwitcherMenu
        workspaces={workspaces}
        total={total}
        isLoading={isWorkspacesLoading}
        selectedId={activeWorkspace?.['@id'] ?? null}
        showPortal
        portalTitle={siteTitle}
        portalSectionLabel={intl.formatMessage(messages.portalLabel)}
      />
    </MenuTrigger>
  );
}

export default NavigationTreeHeader;
