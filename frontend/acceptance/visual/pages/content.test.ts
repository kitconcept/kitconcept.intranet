import { describePages } from './helpers';

// Ported from the Cypress spec content.
describePages(
  'Content types',
  [
    '/qa/content-types/page',
    '/qa/content-types/image-light',
    '/qa/content-types/event',
  ],
  '/qa/content-types/',
  'content',
);
