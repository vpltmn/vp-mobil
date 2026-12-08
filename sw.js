// VP mobil servis çalışanı: yalnız uygulama kabuğunu (aynı kökenli dosyalar) önbelleğe alır.
// GitHub API isteklerine (veri ve anahtar) hiç dokunmaz; veriler uygulamanın kendi IndexedDB önbelleğindedir.
const SURUM = 'vp-mobil-v1'
const KABUK = ['./', './index.html', './manifest.webmanifest', './ikon-192.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(KABUK)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((anahtarlar) => Promise.all(anahtarlar.filter((a) => a !== SURUM).map((a) => caches.delete(a))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  const istek = e.request
  if (istek.method !== 'GET' || new URL(istek.url).origin !== self.location.origin) return
  // Ağ öncelikli (yeni sürüm hemen gelsin), çevrimdışıysa önbellek
  e.respondWith(
    fetch(istek)
      .then((yanit) => {
        if (yanit.ok) {
          const kopya = yanit.clone()
          void caches.open(SURUM).then((c) => c.put(istek, kopya))
        }
        return yanit
      })
      .catch(() => caches.match(istek).then((y) => y ?? caches.match('./index.html')))
  )
})
