// Service Worker - Diario de Emociones
// Maneja notificaciones push y recordatorios aleatorios

const CACHE_NAME = 'emotion-diary-v1'
let scheduledTimers = []

// Instalar SW
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

// Recibir mensajes desde la app
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SCHEDULE_RANDOM') {
    clearScheduledTimers()
    const times = event.data.times || []
    times.forEach(timestamp => {
      const delay = timestamp - Date.now()
      if (delay > 0) {
        const timer = setTimeout(() => {
          showRandomNotification()
        }, delay)
        scheduledTimers.push(timer)
      }
    })
  }
})

function clearScheduledTimers() {
  scheduledTimers.forEach(t => clearTimeout(t))
  scheduledTimers = []
}

function showRandomNotification() {
  const messages = [
    '¿Cómo te sientes en este momento?',
    'Pausa un instante. ¿Qué emoción está presente ahora?',
    'Un momento para conectar contigo mismo.',
    '¿Qué está pasando dentro de ti ahora mismo?',
    'Registra cómo te sientes en este instante.',
  ]
  const msg = messages[Math.floor(Math.random() * messages.length)]

  self.registration.showNotification('Diario de Emociones 🌿', {
    body: msg,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: 'random-check-in',
    renotify: true,
    actions: [
      { action: 'register', title: '✍️ Registrar' },
      { action: 'dismiss', title: 'Ahora no' }
    ],
    data: { url: '/?modal=new&source=random' }
  })
}

// Recibir notificaciones push desde el servidor
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {}
  event.waitUntil(
    self.registration.showNotification(data.title || 'Diario de Emociones 🌿', {
      body: data.body || '¿Cómo te sientes ahora?',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: data.tag || 'reminder',
      data: { url: data.url || '/?modal=new' }
    })
  )
})

// Click en notificación
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  if (event.action === 'dismiss') return

  const url = event.notification.data?.url || '/'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      const existing = clients.find(c => c.url.includes(self.location.origin))
      if (existing) {
        existing.focus()
        existing.postMessage({ type: 'OPEN_ENTRY', url })
      } else {
        self.clients.openWindow(self.location.origin + url)
      }
    })
  )
})
