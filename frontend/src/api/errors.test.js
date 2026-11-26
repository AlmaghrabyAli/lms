import { describe, expect, it } from 'vitest';
import { ERROR_MESSAGES } from './errorMessages.js';
import {
  applyServerErrors,
  getErrorMessage,
  mapValidationMessage,
  normalizeError,
} from './errors.js';

describe('API error normalization and translation', () => {
  it('extracts network errors and ASP.NET PascalCase field errors', () => {
    const net = normalizeError({ message: 'Network Error' });
    expect(net.status).toBe(0);
    expect(net.isNetworkError).toBe(true);
    expect(getErrorMessage(net)).toBe(
      "We couldn't reach the server. Check your connection and try again.",
    );

    const valErr = {
      response: {
        status: 400,
        data: {
          title: 'One or more validation errors occurred.',
          status: 400,
          errors: {
            FullName: ['The FullName field is required.'],
            Email: ['The Email field is not a valid e-mail address.'],
          },
        },
      },
    };
    const normalized = normalizeError(valErr);
    expect(normalized.fieldErrors.fullName).toBe('Full name is required.');
    expect(normalized.fieldErrors.email).toBe('Enter a valid email address.');
  });

  it('maps every known BACKEND.md error title in ERROR_MESSAGES', () => {
    for (const [title, expectedMessage] of Object.entries(ERROR_MESSAGES)) {
      const err = {
        response: {
          status: title === 'An unexpected error occurred' ? 500 : 409,
          data: { title },
        },
      };
      expect(getErrorMessage(err)).toBe(expectedMessage);
    }
  });

  it('prefers specific backend detail on 409 business-rule conflicts except Unauthorized/500', () => {
    for (const [title, detail] of [
      [
        'MaxScore conflict',
        'A graded submission already has 92 points, so MaxScore cannot be lower than that.',
      ],
      [
        'Module cannot be deleted',
        'Students already have progress on lessons of this module; unpublish or edit it instead.',
      ],
      [
        'Lesson cannot be deleted',
        'A published course must keep at least one lesson. Unpublish it first.',
      ],
      ['User owns courses', 'This user owns courses and cannot be changed to Student.'],
    ]) {
      expect(
        getErrorMessage({ response: { status: 409, data: { title, detail, status: 409 } } }),
      ).toBe(detail);
    }

    expect(
      getErrorMessage({
        response: { status: 401, data: { title: 'Unauthorized', detail: 'Token invalid' } },
      }),
    ).toBe('Your session has expired. Please log in again.');

    expect(
      getErrorMessage({
        response: {
          status: 500,
          data: { title: 'An unexpected error occurred', detail: 'Stack trace' },
        },
      }),
    ).toBe('Something went wrong on our side. Please try again later.');
  });

  it('maps validation messages cleanly and handles applyServerErrors', () => {
    expect(mapValidationMessage('VideoUrl must be a youtube link')).toBe(
      'Only YouTube links are accepted.',
    );
    expect(mapValidationMessage('Custom server message')).toBe('Custom server message');

    const calls = [];
    const fakeSetError = (field, opts) => calls.push({ field, opts });
    const err = {
      response: {
        status: 400,
        data: {
          title: 'One or more validation errors occurred.',
          errors: {
            Email: ['The Email field is required.'],
            OtherField: ['Unexpected issue'],
          },
        },
      },
    };
    const leftover = applyServerErrors(err, fakeSetError, ['email', 'password']);
    expect(calls).toHaveLength(1);
    expect(calls[0].field).toBe('email');
    expect(leftover).toBe('Unexpected issue');

    const allMatchedErr = {
      response: {
        status: 400,
        data: {
          title: 'One or more validation errors occurred.',
          errors: {
            Email: ['The Email field is required.'],
          },
        },
      },
    };
    expect(applyServerErrors(allMatchedErr, fakeSetError, ['email'])).toBeNull();
  });
});
