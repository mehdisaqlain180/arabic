/**
 * Gravity Games - Cloudflare Worker Edge Wrapper
 * Enforces HTTP -> HTTPS 301 redirect and explicit UTF-8 Content-Type headers
 * across static assets, pretty URLs, and 404 responses.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();
    const isLocalHost =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname.endsWith('.local');

    let visitorScheme = '';
    const cfVisitor = request.headers.get('cf-visitor');
    if (cfVisitor) {
      try {
        visitorScheme = String(JSON.parse(cfVisitor).scheme || '').toLowerCase();
      } catch {
        // Ignore malformed header
      }
    }

    const forwardedProto = (request.headers.get('x-forwarded-proto') || '')
      .split(',')[0]
      .trim()
      .toLowerCase();

    if (!isLocalHost && (url.protocol === 'http:' || visitorScheme === 'http' || forwardedProto === 'http')) {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    const response = await env.ASSETS.fetch(request);

    // Preserve edge canonical / trailing-slash redirects untouched
    if (response.status >= 300 && response.status < 400) {
      return response;
    }

    const headers = new Headers(response.headers);
    const pathname = url.pathname.toLowerCase();
    const currentCt = (headers.get('Content-Type') || '').toLowerCase();

    if (currentCt.startsWith('text/html')) {
      headers.set('Content-Type', 'text/html; charset=utf-8');
    } else if (currentCt.startsWith('text/css') || pathname.endsWith('.css')) {
      headers.set('Content-Type', 'text/css; charset=utf-8');
    } else if (currentCt.includes('javascript') || pathname.endsWith('.js') || pathname.endsWith('.mjs')) {
      headers.set('Content-Type', 'application/javascript; charset=utf-8');
    } else if (currentCt.includes('xml') || pathname.endsWith('.xml')) {
      headers.set('Content-Type', 'application/xml; charset=utf-8');
    } else if (pathname.endsWith('.webmanifest') || currentCt.includes('manifest+json')) {
      headers.set('Content-Type', 'application/manifest+json; charset=utf-8');
    } else if (pathname.endsWith('.json') || currentCt.startsWith('application/json')) {
      headers.set('Content-Type', 'application/json; charset=utf-8');
    } else if (!currentCt && (pathname === '/' || pathname.endsWith('/') || pathname.endsWith('.html'))) {
      headers.set('Content-Type', 'text/html; charset=utf-8');
    }

    if (!isLocalHost) {
      headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    headers.set('X-Content-Type-Options', 'nosniff');

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
