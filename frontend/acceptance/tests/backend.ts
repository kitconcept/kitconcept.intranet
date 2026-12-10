import type { APIRequestContext, Page } from '@playwright/test';
import { createContent } from './content';
import { expect } from './test';

// Test setup through the REST API, as admin. The API URL is read the same way
// content.ts and login.ts read it.

export function apiURL() {
  const hostname = process.env.BACKEND_HOST || '127.0.0.1';
  const siteId = process.env.SITE_ID || 'plone';
  return process.env.API_PATH || `http://${hostname}:55001/${siteId}`;
}

const AUTHORIZATION = `Basic ${Buffer.from('admin:secret').toString('base64')}`;

const HEADERS = { Accept: 'application/json', Authorization: AUTHORIZATION };

function requestContext(requestOrPage: APIRequestContext | Page) {
  return 'request' in requestOrPage ? requestOrPage.request : requestOrPage;
}

async function checked(
  response: Awaited<ReturnType<APIRequestContext['get']>>,
  what: string,
) {
  if (!response.ok()) {
    throw new Error(
      `${what} failed: ${response.url()} returned ${response.status()} ${response.statusText()}`,
    );
  }
  return response;
}

/** Reads the JSON of the content at `path` (e.g. `/my-page`). */
export async function getContentJSON(
  requestOrPage: APIRequestContext | Page,
  path: string,
) {
  const response = await checked(
    await requestContext(requestOrPage).get(`${apiURL()}${path}`, {
      headers: HEADERS,
    }),
    'getContentJSON',
  );
  return response.json();
}

/** Sets a registry record, like Volto's `cy.setRegistry`. */
export async function setRegistry(
  requestOrPage: APIRequestContext | Page,
  record: string,
  value: unknown,
) {
  await checked(
    await requestContext(requestOrPage).patch(`${apiURL()}/@registry/`, {
      headers: HEADERS,
      data: { [record]: value },
    }),
    'setRegistry',
  );
}

async function solrMaintenance(
  requestOrPage: APIRequestContext | Page,
  action: 'reindex' | 'clear',
) {
  await checked(
    await requestContext(requestOrPage).get(
      `${apiURL()}/@@solr-maintenance/${action}`,
      { headers: { Authorization: AUTHORIZATION }, timeout: 60_000 },
    ),
    `Solr ${action}`,
  );
}

/**
 * Activates Solr and reindexes the site into it. The backend's registry
 * defaults point at localhost:8983; in CI the `acceptance` compose profile
 * starts that Solr. The index is shared, so Solr tests rely on `workers: 1`.
 */
export async function activateSolr(requestOrPage: APIRequestContext | Page) {
  await setRegistry(requestOrPage, 'collective.solr.active', true);
  await solrMaintenance(requestOrPage, 'reindex');
}

/** Empties the Solr index, so the next test starts from a clean index. */
export async function clearSolr(requestOrPage: APIRequestContext | Page) {
  await solrMaintenance(requestOrPage, 'clear');
}

/** Sets the site's mail sender address, which sending forms need. */
export async function setMailSender(
  requestOrPage: APIRequestContext | Page,
  email: string,
) {
  await checked(
    await requestContext(requestOrPage).patch(
      `${apiURL()}/@controlpanels/mail`,
      {
        headers: HEADERS,
        data: { email_from_address: email, email_from_name: 'Plone' },
      },
    ),
    'setMailSender',
  );
}

/**
 * Gives the site root a title and a Text block. The test fixture's root has
 * none, and saving the root edit form then only sends the changed `blocks`,
 * leaving `blocks_layout` empty so that nothing renders.
 */
export async function setRootBlocks(requestOrPage: APIRequestContext | Page) {
  const title = 'a0d4c26a-a12f-4b8a-9d6e-8e2f1f1b6a01';
  const text = 'a0d4c26a-a12f-4b8a-9d6e-8e2f1f1b6a02';
  await checked(
    await requestContext(requestOrPage).patch(`${apiURL()}/`, {
      headers: HEADERS,
      data: {
        blocks: { [title]: { '@type': 'title' }, [text]: { '@type': 'slate' } },
        blocks_layout: { items: [title, text] },
      },
    }),
    'setRootBlocks',
  );
}

/** Creates a user with the given global roles. */
export async function createUser(
  requestOrPage: APIRequestContext | Page,
  user: {
    username: string;
    password: string;
    fullname: string;
    email: string;
    roles: string[];
  },
) {
  await checked(
    await requestContext(requestOrPage).post(`${apiURL()}/@users`, {
      headers: HEADERS,
      data: user,
    }),
    'createUser',
  );
}

// A 1x1 PNG, enough for the image scales Plone renders.
export const IMAGE_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

/**
 * Creates an Image with real image data (`createContent` sends Images
 * without any).
 */
export async function createImage(
  requestOrPage: APIRequestContext | Page,
  {
    contentId = 'my-image',
    contentTitle = 'My Image',
    path = '',
  }: { contentId?: string; contentTitle?: string; path?: string } = {},
) {
  return createContent(requestOrPage, {
    contentType: 'Image',
    contentId,
    contentTitle,
    path,
    bodyModifier: (body) => ({
      ...body,
      image: {
        data: IMAGE_PNG_BASE64,
        encoding: 'base64',
        filename: 'image.png',
        'content-type': 'image/png',
      },
    }),
  });
}

/** Creates an item and returns its UID. */
export async function createContentUID(
  requestOrPage: APIRequestContext | Page,
  contentType: string,
  contentId: string,
  contentTitle: string,
) {
  const response = await createContent(requestOrPage, {
    contentType,
    contentId,
    contentTitle,
  });
  expect(response.ok()).toBeTruthy();
  return ((await response.json()) as { UID: string }).UID;
}

export type PersonParams = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  building?: string;
  room?: string;
  responsibilities?: string[];
  locationUID?: string;
  organisationalUnitUID?: string;
};

/** Creates a Person; its title comes from the first and last name. */
export async function createPerson(
  requestOrPage: APIRequestContext | Page,
  person: PersonParams,
) {
  return createContent(requestOrPage, {
    contentType: 'Person',
    contentId: person.id,
    contentTitle: '',
    bodyModifier: ({ title: _title, ...body }) => ({
      ...body,
      first_name: person.firstName,
      last_name: person.lastName,
      ...(person.email && { contact_email: person.email }),
      ...(person.building && { contact_building: person.building }),
      ...(person.room && { contact_room: person.room }),
      ...(person.responsibilities && {
        responsibilities: person.responsibilities,
      }),
      ...(person.locationUID && {
        location_reference: [person.locationUID],
      }),
      ...(person.organisationalUnitUID && {
        organisational_unit_reference: [person.organisationalUnitUID],
      }),
    }),
  });
}
