// A service worker that makes the page "cross-origin isolated", which browsers
// require before a page may use threads (shared memory). It adds to every
// response the headers that a web server would otherwise send:
//   Cross-Origin-Opener-Policy: same-origin
//   Cross-Origin-Embedder-Policy: require-corp
// It is only needed where the server cannot be configured (GitHub Pages).

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event =>
{
	const request = event.request;
	
	if ( request.cache === 'only-if-cached' && request.mode !== 'same-origin' )
	{
		return;
	}
	
	event.respondWith(fetch(request).then(response =>
	{
		if ( response.status === 0 )
		{
			return response; // opaque: cannot be changed
		}
		
		const headers = new Headers(response.headers);
		
		headers.set('Cross-Origin-Opener-Policy', 'same-origin');
		headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
		headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
		
		return new Response(response.body, {status: response.status, statusText: response.statusText, headers: headers});
	}));
});
