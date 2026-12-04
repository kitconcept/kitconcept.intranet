import { defineMessages } from 'react-intl';

/**
 * Messages of the image paste and upload in Wiki Pages (#893), used by the
 * volto-plate shadows in customizations/@kitconcept/volto-plate/plate/plugins
 * and by the Form shadow.
 */
export const messages = defineMessages({
  imagesUploadingTitle: {
    id: 'Images are still uploading',
    defaultMessage: 'Images are still uploading',
  },
  imagesUploadingSave: {
    id: 'Save again once the pasted images are uploaded.',
    defaultMessage: 'Save again once the pasted images are uploaded.',
  },
  imagesNotUploadedTitle: {
    id: 'Images that are not uploaded',
    defaultMessage: 'Images that are not uploaded',
  },
  imagesNotUploadedSave: {
    id: '{count, plural, one {# image in the page was not uploaded. Delete it or paste it again, then save.} other {# images in the page were not uploaded. Delete them or paste them again, then save.}}',
    defaultMessage:
      '{count, plural, one {# image in the page was not uploaded. Delete it or paste it again, then save.} other {# images in the page were not uploaded. Delete them or paste them again, then save.}}',
  },
  imagesUploading: {
    id: 'Uploading pasted images',
    defaultMessage: 'Uploading pasted images',
  },
  imagesUploadingCount: {
    id: '{done} of {total} done.',
    defaultMessage: '{done} of {total} done.',
  },
  imagesUploadingProgress: {
    id: '{done} of {total} done. Please wait before saving.',
    defaultMessage: '{done} of {total} done. Please wait before saving.',
  },
  imagesUploaded: {
    id: '{count, plural, one {# image uploaded} other {# images uploaded}}',
    defaultMessage:
      '{count, plural, one {# image uploaded} other {# images uploaded}}',
  },
  imagesLeftOut: {
    id: 'Some pasted images were left out',
    defaultMessage: 'Some pasted images were left out',
  },
  imagesTooLarge: {
    id: '{count, plural, one {# image is larger than {limit, number} MB.} other {# images are larger than {limit, number} MB.}}',
    defaultMessage:
      '{count, plural, one {# image is larger than {limit, number} MB.} other {# images are larger than {limit, number} MB.}}',
  },
  imageTooLargeTitle: {
    id: 'Image too large',
    defaultMessage: 'Image too large',
  },
  imageTooLarge: {
    id: 'The image “{name}” ({size, number} MB) is larger than {limit, number} MB.',
    defaultMessage:
      'The image “{name}” ({size, number} MB) is larger than {limit, number} MB.',
  },
  imageUploadFailedTitle: {
    id: 'Image not uploaded',
    defaultMessage: 'Image not uploaded',
  },
  imageUploadFailed: {
    id: 'The image “{name}” could not be uploaded.',
    defaultMessage: 'The image “{name}” could not be uploaded.',
  },
  imagesNotUploaded: {
    id: '{count, plural, one {# image could not be uploaded.} other {# images could not be uploaded.}}',
    defaultMessage:
      '{count, plural, one {# image could not be uploaded.} other {# images could not be uploaded.}}',
  },
});
