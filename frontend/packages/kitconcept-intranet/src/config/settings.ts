import type { ConfigType } from '@plone/registry';
import type { VLTSettings } from '@kitconcept/volto-light-theme/types';
import FeedBackForm from '../components/FeedBackForm/FeedBackForm';
import DocumentReviewPlug from '@kitconcept/intranet/components/Toolbar/DocumentReviewPlug';
import DashboardMenu from '@kitconcept/intranet/components/Dashboard/DashboardMenu';
import DashboardView from '@kitconcept/intranet/components/Dashboard/DashboardView';
import feedbackContactForm from '../reducers/feedbackContactForm/feedbackContactForm';
import profilePlaceholder from '../assets/profile-placeholder.svg';
import Header from '../components/Header/Header';

export default function install(config: ConfigType) {
  const nonContentRoutes = [
    ...config.settings.nonContentRoutes,
    '/feedback-form',
    /^.*\/feedback-form$/,
  ];
  config.addonRoutes = [
    ...config.addonRoutes,
    {
      path: ['/feedback-form', '/**/feedback-form'],
      component: FeedBackForm,
    },
    { path: '/**/dashboard', exact: true, component: DashboardView },
  ];
  config.addonReducers = {
    ...config.addonReducers,
    feedbackContactForm,
  };

  config.settings.appExtras = [
    ...config.settings.appExtras,
    { match: '/', component: DocumentReviewPlug, props: {} },
    { match: '/', component: DashboardMenu, props: {} },
  ];

  config.settings.DSGVOBanner = Object.assign({}, config.settings.DSGVOBanner, {
    showBanner: true,
    tracker: {},
  });
  config.blocks.blocksConfig.dsgvoBanner.restricted = true;

  config.settings.isMultilingual = false;
  config.settings.nonContentRoutes = nonContentRoutes;
  config.settings.defaultLanguage = process.env.SITE_DEFAULT_LANGUAGE || 'de';
  config.settings.supportedLanguages = ['de', 'en'];

  // Volto Light Theme Configuration
  config.registerUtility({
    name: 'workspaces',
    type: 'header',
    method: Header,
  });
  (config.settings.vlt as VLTSettings).components.header = 'workspaces';
  config.settings.intranetHeader = true;
  config.settings.siteLabel = 'Intranet';
  config.settings.displayLogout = false;
  config.settings.placeholderImages = {
    ...config.settings.placeholderImages,
    Person: profilePlaceholder,
  };

  config.settings.apiExpanders = [
    ...config.settings.apiExpanders,
    { match: '', GET_CONTENT: ['byline', 'clm', 'watch'] },
  ];

  return config;
}
