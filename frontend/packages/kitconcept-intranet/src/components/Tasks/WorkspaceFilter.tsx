import { useIntl } from 'react-intl';
import WorkspaceSelector from '../WorkspaceSelector/WorkspaceSelector';
import type { Workspace } from '../WorkspaceSwitcher/workspaceSearch';

export default function WorkspaceFilter({
  value,
  workspaces,
  total,
  isLoading,
  disabled,
  onChange,
}: {
  value: Workspace | null;
  workspaces: Workspace[];
  total: number;
  isLoading: boolean;
  disabled: boolean;
  onChange: (value: Workspace | null) => void;
}) {
  const intl = useIntl();
  const all = intl.formatMessage({
    id: 'All workspaces',
    defaultMessage: 'All workspaces',
  });
  return (
    <WorkspaceSelector
      label={intl.formatMessage({
        id: 'Workspace',
        defaultMessage: 'Workspace',
      })}
      selectedPath={value?.['@id'] ?? null}
      selectedTitle={value?.title || all}
      allLabel={all}
      workspaces={workspaces}
      total={total}
      isLoading={isLoading}
      disabled={disabled}
      onChange={onChange}
    />
  );
}
