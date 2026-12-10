import { useDispatch, useSelector } from 'react-redux';
import { useIntl, defineMessages } from 'react-intl';
import { toast } from 'react-toastify';
import { approveReview } from '@kitconcept/intranet/actions/review/review';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import Toast from '@plone/volto/components/manage/Toast/Toast';

const messages = defineMessages({
  markAsReviewed: {
    id: 'Mark as Reviewed',
    defaultMessage: 'Mark as Reviewed',
  },
  markChangesRequired: {
    id: 'Mark Changes Required',
    defaultMessage: 'Mark Changes Required',
  },
  delegateReviewUpdate: {
    id: 'Delegate Review Update',
    defaultMessage: 'Delegate Review Update',
  },
  postponeReview: {
    id: 'Postpone Review',
    defaultMessage: 'Postpone Review',
  },
  documentReview: {
    id: 'Document Review',
    defaultMessage: 'Document Review',
  },
  success: {
    id: 'Success',
    defaultMessage: 'Success',
  },
  last_updated: {
    id: 'Last updated',
    defaultMessage: 'Last updated',
  },
  next_review: {
    id: 'Next review',
    defaultMessage: 'Next review',
  },
  messageReviewed: {
    id: 'Content marked as reviewed',
    defaultMessage: 'Content marked as reviewed',
  },
});

const DocumentReview = (props) => {
  const dispatch = useDispatch();
  const content = useSelector((state) => state.content.data);
  const intl = useIntl();
  const handleMarkAsReviewed = () => {
    dispatch(approveReview(flattenToAppURL(content['@id']))).then(() => {
      toast.success(
        <Toast
          success
          title={intl.formatMessage(messages.success)}
          content={intl.formatMessage(messages.messageReviewed)}
        />,
      );
    });
  };
  return (
    <div className="review-menu">
      <ul>
        <li className="review-menu-header">
          {intl.formatMessage(messages.documentReview)}
        </li>
        <li>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              handleMarkAsReviewed();
            }}
          >
            {intl.formatMessage(messages.markAsReviewed)}
          </button>
        </li>
        {/* "Changes requested" has no action yet: hidden until it does.
        <li>
          <button type="button" role="menuitem" onClick={() => {}}>
            {intl.formatMessage(messages.markChangesRequired)}
          </button>
        </li>
        */}
        <li>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              props.openReviewSidebar('DelegateReview');
            }}
          >
            {intl.formatMessage(messages.delegateReviewUpdate)}
          </button>
        </li>

        <li>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              props.openReviewSidebar('PostponeReview');
            }}
          >
            {intl.formatMessage(messages.postponeReview)}
          </button>
        </li>

        <div className="review-info-item">
          <div className="review-info-row">
            <p className="review-info-label">
              {intl.formatMessage(messages.last_updated)}:
            </p>
            <p className="review-info-value">
              {content?.review_completed_date ?? ''}
            </p>
          </div>
          <div className="review-info-row">
            <p className="review-info-label">
              {intl.formatMessage(messages.next_review)}:
            </p>
            <p className="review-info-value due_date">
              {content?.review_due_date ?? ''}
            </p>
          </div>
        </div>
      </ul>
    </div>
  );
};

export default DocumentReview;
