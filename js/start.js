/* Runs last, when every screen is ready. */
hud(); go(decodeURIComponent(location.hash.slice(1)) || 'home', true); SYNC.init();
/* Keep the site in the browser (online site only), so it opens fast and works offline. */
if (ONLINE && 'serviceWorker' in navigator) {
 const had = !!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('The site was updated. Refresh the page to use the new version.'); });
 navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { });
}
