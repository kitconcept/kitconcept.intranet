import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify';
import { reportImageUploadError, uploadErrorDetails } from './imageUploadError';
import type { FormatMessage } from './imageUploadProgress';

vi.mock('react-toastify', () => ({ toast: { error: vi.fn() } }));

const formatMessage: FormatMessage = (descriptor, values) =>
  `${descriptor.id}${values ? ` ${JSON.stringify(values)}` : ''}`;

// Plone's answer to a ConflictError, as seen on .io.
const body = {
  type: 'ConflictError',
  message:
    'database conflict error (oid 0x036812, class UniqueIdGeneratorTool)',
  traceback: ['File "/app/lib/python3.14/site-packages/ZPublisher/..."'],
};

// Over HTTP/2 the status text is empty, and superagent makes the error's
// message from the whole response body.
const http2Error = () =>
  Object.assign(new Error(JSON.stringify(body)), {
    status: 500,
    response: { body, text: JSON.stringify(body) },
  });

describe('reportImageUploadError', () => {
  let consoleError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.mocked(toast.error).mockClear();
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('tells the user which image was not uploaded, without the server error', () => {
    reportImageUploadError(
      http2Error(),
      { name: 'photo.png' },
      { formatMessage },
    );

    expect(toast.error).toHaveBeenCalledTimes(1);
    const { props } = vi.mocked(toast.error).mock.calls[0][0] as any;
    expect(props.content).toBe(
      'The image “{name}” could not be uploaded. {"name":"photo.png"}',
    );
    expect(JSON.stringify(props)).not.toContain('traceback');
    expect(JSON.stringify(props)).not.toContain('ConflictError');
  });

  it('puts the server error into the console', () => {
    reportImageUploadError(
      http2Error(),
      { name: 'photo.png' },
      { formatMessage },
    );

    expect(consoleError).toHaveBeenCalledWith(
      'Image upload failed: photo.png',
      body,
    );
  });

  it('shows nothing with notify: false, but still logs', () => {
    reportImageUploadError(
      http2Error(),
      { name: 'photo.png' },
      { notify: false, formatMessage },
    );

    expect(toast.error).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalledTimes(1);
  });

  it('has an English fallback without formatMessage', () => {
    reportImageUploadError(new Error('offline'), { name: '' });

    const { props } = vi.mocked(toast.error).mock.calls[0][0] as any;
    expect(props.content).toBe(
      'The image “pasted-image” could not be uploaded.',
    );
  });
});

describe('uploadErrorDetails', () => {
  it('prefers the JSON body, then the text, then the error', () => {
    expect(uploadErrorDetails(http2Error())).toEqual(body);
    expect(uploadErrorDetails({ response: { text: 'Bad Gateway' } })).toBe(
      'Bad Gateway',
    );
    const offline = new Error('offline');
    expect(uploadErrorDetails(offline)).toBe(offline);
  });
});
