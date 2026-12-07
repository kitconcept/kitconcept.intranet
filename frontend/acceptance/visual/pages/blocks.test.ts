import { describePages } from './helpers';

// The blocks of the example content, one page per block.
// Ported from the Cypress specs blocks-A, blocks-B and blocks-grid.
describePages(
  'Blocks',
  [
    '/qa/block/heading-block',
    '/qa/block/button-block',
    '/qa/block/highlight-block',
    '/qa/block/image-block',
    '/qa/block/introduction-block',
    '/qa/block/separator-block',
    '/qa/block/teaser-block',
    '/qa/block/table-block',
    '/qa/block/text-block',
    '/qa/block/video-block',
    '/qa/block/toc-block',
    '/qa/block/block-accordion',
    '/qa/block/maps-block',
    '/qa/block/grid-block/text',
    '/qa/block/grid-block/image',
    '/qa/block/grid-block/teaser',
  ],
  '/qa/block/',
  'block',
);
