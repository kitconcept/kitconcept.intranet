import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useIntl } from 'react-intl';
import { toast } from 'react-toastify';
import Toast from '@plone/volto/components/manage/Toast/Toast';

export default function UnlockError() {
  const intl = useIntl();
  const error = useSelector((state) => state.content.unlock.error);

  useEffect(() => {
    if (error) {
      toast.error(
        <Toast
          error
          title={intl.formatMessage({
            id: 'Could not unlock this page. Please try again.',
            defaultMessage: 'Could not unlock this page. Please try again.',
          })}
        />,
      );
    }
  }, [error, intl]);

  return null;
}
