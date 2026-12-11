import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildPlayHtml,
  buildArticleHtml,
  buildGenreHtml,
  buildTagHtml,
  buildGenresIndexHtml,
  buildTagsIndexHtml,
} from './hub-builder.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';

app.set('trust proxy', true);

app.use((req, res, next) => {
  const hostHeader = req.headers.host || '';
  const hostname = hostHeader.split(':')[0].toLowerCase();
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0' || hostname.endsWith('.local');
  const forwardedProto = (req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();

  if (!isLocal && forwardedProto === 'http' && hostHeader) {
    return res.redirect(301, `https://${hostHeader}${req.originalUrl}`);
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

// Rewrite map migrated from _redirects / sw.js for game bundles referencing root /assets/*
const ASSET_REWRITES = {
  '/assets/index-D9VmC681.js': "/Don't-Trust-The-Floor/assets/index-D9VmC681.js",
  '/assets/index-DidBH2Kp.css': "/Don't-Trust-The-Floor/assets/index-DidBH2Kp.css",
  '/assets/index-BMwqUhe3.css': '/Neon-Wave-Legends/assets/index-BMwqUhe3.css',
  '/assets/index-B_S9MjvE.js': '/Neon-Wave-Legends/assets/index-B_S9MjvE.js',
  '/assets/index-Cd68nujF.css': '/One-Button-Hell/assets/index-Cd68nujF.css',
  '/assets/index-KVZgtUt5.js': '/One-Button-Hell/assets/index-KVZgtUt5.js',
  '/assets/index-CRz3fB4t.js': '/Prism-Rush/assets/index-CRz3fB4t.js',
  '/assets/index-DvnoxroI.css': '/Prism-Rush/assets/index-DvnoxroI.css',
  '/assets/index-jV_uEiAw.js': '/Reality-Changes/assets/index-jV_uEiAw.js',
  '/assets/index-WJD7Bop8.css': '/Reality-Changes/assets/index-WJD7Bop8.css',
  '/assets/index-BGY81bhI.js': '/Savannah-Sovereign/assets/index-BGY81bhI.js',
  '/assets/index-D2o2slNE.css': '/Savannah-Sovereign/assets/index-D2o2slNE.css',
  '/assets/index-ChNP0ICl.css': '/swingline/assets/index-ChNP0ICl.css',
  '/assets/index-D-MpTOUe.js': '/swingline/assets/index-D-MpTOUe.js',
  '/assets/door-icon.svg': '/the-fake-exit/assets/door-icon.svg',
  '/assets/index-BT-Kubhw.js': '/the-fake-exit/assets/index-BT-Kubhw.js',
  '/assets/index-DdEPpUf8.css': '/the-fake-exit/assets/index-DdEPpUf8.css',
  '/assets/logo-CmA8_L1Q.svg': '/the-fake-exit/assets/logo-CmA8_L1Q.svg',
  '/assets/logo.svg': '/the-fake-exit/assets/logo.svg',
  '/assets/skull-icon.svg': '/the-fake-exit/assets/skull-icon.svg',
  '/assets/index-0mv6DrIp.css': '/threshold-shift/assets/index-0mv6DrIp.css',
  '/assets/index-DhbKtyPW.js': '/threshold-shift/assets/index-DhbKtyPW.js',
  '/assets/index-BOB8fjTq.css': '/trust-issues/assets/index-BOB8fjTq.css',
  '/assets/index-DbnShG_P.js': '/trust-issues/assets/index-DbnShG_P.js',
  '/assets/index-A_vNoe2W.js': '/vector-flip/assets/index-A_vNoe2W.js',
  '/assets/index-B7YF1nYG.css': '/vector-flip/assets/index-B7YF1nYG.css',
  '/assets/index-BoJum0Y1.js': '/carrom-club/assets/index-BoJum0Y1.js',
  '/assets/index-DT_70iej.css': '/carrom-club/assets/index-DT_70iej.css',
  '/assets/index-C94dfr8X.js': '/world-club-arcade-football/assets/index-C94dfr8X.js',
  '/assets/index-DyJqCL9a.css': '/world-club-arcade-football/assets/index-DyJqCL9a.css',
};

app.use((req, res, next) => {
  const rewrittenPath = ASSET_REWRITES[req.path];
  if (rewrittenPath) {
    return res.sendFile(path.join(__dirname, rewrittenPath));
  }
  next();
});

app.get(['/games', '/games/', '/games/index.html'], (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(buildGenresIndexHtml());
});

app.get(['/games/:genre', '/games/:genre/', '/games/:genre.html'], (req, res) => {
  const html = buildGenreHtml(req.params.genre);
  if (!html) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).sendFile(path.join(__dirname, '404.html'));
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

app.get(['/tags', '/tags/', '/tags/index.html'], (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(buildTagsIndexHtml());
});

app.get(['/tags/:tag', '/tags/:tag/', '/tags/:tag.html'], (req, res) => {
  const html = buildTagHtml(req.params.tag);
  if (!html) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).sendFile(path.join(__dirname, '404.html'));
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

app.get(['/play', '/play.html'], (req, res) => {
  const gameSlug = typeof req.query.game === 'string' ? req.query.game : '';
  const html = buildPlayHtml(gameSlug);
  if (!html) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).sendFile(path.join(__dirname, '404.html'));
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

app.get(['/article', '/article.html'], (req, res) => {
  const articleId = typeof req.query.id === 'string' ? req.query.id : '';
  const html = buildArticleHtml(articleId);
  if (!html) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).sendFile(path.join(__dirname, '404.html'));
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

app.get(['/best-free-steam-games-low-end-pc', '/best-free-steam-games-low-end-pc/', '/best-free-steam-games-low-end-pc.html'], (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.sendFile(path.join(__dirname, 'best-free-steam-games-low-end-pc.html'));
});

app.use(
  express.static(__dirname, {
    extensions: ['html'],
    setHeaders: (res, filePath) => {
      const lower = filePath.toLowerCase();
      if (lower.endsWith('.html') || lower.endsWith('.htm')) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
      } else if (lower.endsWith('.css')) {
        res.setHeader('Content-Type', 'text/css; charset=utf-8');
      } else if (lower.endsWith('.js') || lower.endsWith('.mjs')) {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      } else if (lower.endsWith('.xml')) {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      } else if (lower.endsWith('.webmanifest')) {
        res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
      }
    },
  })
);

app.use((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Gravity Games server listening on http://${HOST}:${PORT}`);
});
