import type { ConfigType } from '@plone/registry';
import installSettings from './config/settings';
import installSlots from './config/slots';
import installWidgets from './config/widgets';
import installBlocks from './config/blocks';
import installTasks from './config/tasks';
import installNotifications from './config/notifications';
import PersonView from './components/theme/PersonView';
import PersonSummary from './components/Summary/PersonSummary';
import { defineMessages } from 'react-intl';
import PersonResultItem from './components/SolrSearch/resultItems/PersonResultItem';
import personSVG from '@plone/volto/icons/user.svg';

// Texts of volto-plate and @plone/plate that the intranet words differently:
// the catalogs of this package give them in German and in English.
defineMessages({
  csvFileHelp: {
    id: 'A CSV file of this site. Pick it with the browse button or paste its address.',
    defaultMessage:
      'A CSV file inside the intranet. Pick it with the browse button or paste its address.',
  },
  csvFileOutside: {
    id: 'Only CSV files of this site can be shown.',
    defaultMessage: 'Only CSV files inside the intranet can be shown.',
  },
  centreTable: {
    id: 'plate.table.centerTable',
    defaultMessage: 'Centre table',
  },
});

defineMessages({
  listDate: {
    id: 'List with date',
    defaultMessage: 'List with date',
  },
  listingTable: {
    id: 'Table',
    defaultMessage: 'Table',
  },
  // Solr facet labels
  organisationalUnit: {
    id: 'Organisational Unit',
    defaultMessage: 'Organisational Unit',
  },
  responsibilities: {
    id: 'Responsibilities',
    defaultMessage: 'Responsibilities',
  },
  // Solr facet field messages from @kitconcept/volto-solr, which ships no
  // translations for them:
  //   components/theme/SolrSearch/ShowMoreIndicator.jsx
  //   components/theme/SolrSearch/SearchConditionsFieldSearch.jsx
  showMore: {
    id: 'Show more',
    defaultMessage: 'Show more',
  },
  showLess: {
    id: 'Show less',
    defaultMessage: 'Show less',
  },
  search: {
    id: 'Search...',
    defaultMessage: 'Search...',
  },
  // Column of the taxonomy control panel (@eeacms/volto-taxonomy), which has no
  // German translation for it
  count: {
    id: 'Count',
    defaultMessage: 'Count',
  },
});

declare module '@plone/types' {
  export interface GetSiteResponse {
    'kitconcept.person_picture_aspect_ratio': 'rounded1to1' | 'squared4to5';
  }
}

const applyConfig = (config: ConfigType) => {
  installSettings(config);
  installSlots(config);
  installWidgets(config);
  installBlocks(config);
  installTasks(config);
  installNotifications(config);
  (
    config.settings.solrSearchOptions as { showSearchInput?: boolean }
  ).showSearchInput = false;

  config.views.contentTypesViews.Person = PersonView;
  config.registerComponent({
    name: 'Summary',
    component: PersonSummary,
    dependencies: ['Person'],
  });
  (
    config.settings.solrSearchOptions as {
      contentTypeSearchResultViews: Record<string, unknown>;
    }
  ).contentTypeSearchResultViews.Person = PersonResultItem;
  config.settings.contentIcons.Person = personSVG;

  // Empty search should show all results,
  // see https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/342
  (
    config.settings.solrSearchOptions as { doEmptySearch?: boolean }
  ).doEmptySearch = true;

  return config;
};

export default applyConfig;
