import { describePages } from './helpers';

// The spacing between blocks. The listing pages are in
// listings-and-search.test.ts. Ported from the Cypress spec vertical-spacing.
describePages(
  'Vertical spacing',
  [
    '/qa/vertical-spacing/grid-and-button',
    '/qa/vertical-spacing/grid-and-grid',
    '/qa/vertical-spacing/grid-and-text',
    '/qa/vertical-spacing/heading-and-introduction',
    '/qa/vertical-spacing/highlight-and-grid',
    '/qa/vertical-spacing/highlight-and-text',
    '/qa/vertical-spacing/teasers-and-text',
    '/qa/vertical-spacing/text',
  ],
  '/qa/vertical-spacing/',
  'vertical-spacing',
);
