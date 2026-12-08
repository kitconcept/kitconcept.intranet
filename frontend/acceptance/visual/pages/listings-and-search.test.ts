import { describePages } from './helpers';

// Blocks that query the catalog. The page is only compared once the network
// is idle, that is, after the queries returned.
// Ported from the Cypress spec blocks-listingsandsearch, without
// /qa/block/grid-block/listing: its ~70 grids of listings render either 10 or
// about 500 images from one load to the next, and the page is then up to
// 450,000px tall, too tall for a usable screenshot.
describePages(
  'Listings and search',
  [
    '/qa/block/search-block',
    '/qa/vertical-spacing/listing-and-listing',
    '/qa/vertical-spacing/listing-and-text',
  ],
  '/qa/',
  'listing',
);
