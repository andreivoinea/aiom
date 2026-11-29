import { describe, expect, it } from 'vitest';
import { firebaseConfig, usesEmulators } from './config';

const env = {
  VITE_FIREBASE_API_KEY: 'key',
  VITE_FIREBASE_AUTH_DOMAIN: 'aiom.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'aiom',
  VITE_FIREBASE_APP_ID: '1:2:web:3',
};

describe('firebaseConfig', () => {
  it('maps the env vars to the Firebase config', () => {
    expect(firebaseConfig(env)).toEqual({
      apiKey: 'key',
      authDomain: 'aiom.firebaseapp.com',
      projectId: 'aiom',
      appId: '1:2:web:3',
    });
  });

  it.each(Object.keys(env))('is local-only when %s is empty', (key) => {
    expect(firebaseConfig({ ...env, [key]: '' })).toBeUndefined();
  });

  it('is local-only with no env vars', () => {
    expect(firebaseConfig({})).toBeUndefined();
  });
});

describe('usesEmulators', () => {
  it.each([
    ['true', true],
    ['false', false],
    ['', false],
  ])('is %j -> %s', (value, expected) => {
    expect(usesEmulators({ VITE_FIREBASE_EMULATORS: value })).toBe(expected);
  });

  it('is off with no env vars', () => {
    expect(usesEmulators({})).toBe(false);
  });
});
