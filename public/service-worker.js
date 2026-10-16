self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(self.clients.claim());
});

self.addEventListener('push', (evento) => {
  let dados = {};
  try {
    dados = evento.data ? evento.data.json() : {};
  } catch (erro) {
    dados = { title: 'NutriTrack', body: evento.data ? evento.data.text() : '' };
  }

  const titulo = dados.title || 'NutriTrack';
  const opcoes = {
    body: dados.body || '',
    icon: '/favicon.png',
    data: dados.data || {},
  };

  evento.waitUntil(self.registration.showNotification(titulo, opcoes));
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  evento.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
      if (janelas.length > 0) {
        return janelas[0].focus();
      }
      return self.clients.openWindow('/');
    })
  );
});