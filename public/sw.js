// Keep this URL so browsers can replace the previously installed ad worker.
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});
