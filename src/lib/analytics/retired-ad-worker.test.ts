import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';

it('replaces the installed ad worker without loading vendor code', async () => {
  const source = readFileSync(new URL('../../../public/sw.js', import.meta.url), 'utf8');
  const skipWaiting = vi.fn(async () => {});
  const listeners = new Map<string, (event: { waitUntil: (task: Promise<void>) => void }) => void>();
  const importScripts = vi.fn(() => {
    throw new Error('The retired worker must not import external scripts');
  });

  runInNewContext(source, {
    self: {
      addEventListener: (name: string, handler: NonNullable<ReturnType<typeof listeners.get>>) => {
        listeners.set(name, handler);
      },
      skipWaiting,
    },
    importScripts,
  });

  const install = listeners.get('install');
  expect(install).toBeDefined();
  const waitUntil = vi.fn<(task: Promise<void>) => void>();
  install?.({ waitUntil });
  await waitUntil.mock.calls[0]?.[0];

  expect(waitUntil).toHaveBeenCalledOnce();
  expect(skipWaiting).toHaveBeenCalledOnce();
  expect(importScripts).not.toHaveBeenCalled();
  expect(listeners.has('push')).toBe(false);
});
