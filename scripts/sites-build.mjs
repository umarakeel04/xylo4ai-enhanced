import { mkdir, readdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { build } from 'esbuild';

const api = await build({
  stdin: {
    contents: [
      "export { POST as demo } from './app/api/demo/route.ts';",
      "export { GET as contactStatus, POST as sendContact } from './app/api/contact/route.ts';",
    ].join('\n'),
    resolveDir: process.cwd(),
    sourcefile: 'sites-api.ts',
    loader: 'ts',
  },
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'cjs',
  write: false,
  minify: true,
});

const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.rsc': 'text/x-component',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const assets = Object.create(null);
async function asset(url, path) {
  const content = await readFile(path);
  assets[url] = [types[extname(path)] ?? 'application/octet-stream', content.toString('base64')];
}

async function directory(prefix, path) {
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const url = `${prefix}/${entry.name}`;
    const file = join(path, entry.name);
    if (entry.isDirectory()) await directory(url, file);
    else if (entry.isFile()) await asset(url, file);
  }
}

await asset('/', '.next/server/app/index.html');
await asset('/index.rsc', '.next/server/app/index.rsc');
await asset('/404.html', '.next/server/app/_not-found.html');
await asset('/icon.svg', 'app/icon.svg');
await directory('/_next/static', '.next/static');
await directory('', 'public');

const entry = `// Generated from the Next.js production build.
const assets = ${JSON.stringify(assets)};

function apiFor(bindings) {
  const process = { env: bindings };
  const module = { exports: {} };
  ${api.outputFiles[0].text}
  return module.exports;
}

function staticResponse(asset, request, status) {
  const [type, body] = asset;
  const path = new URL(request.url).pathname;
  const headers = new Headers({
    'Content-Type': type,
    'Cache-Control': path.startsWith('/_next/static/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  if (path === '/') headers.set('Vary', 'RSC');
  return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(body), byte => byte.charCodeAt(0)), { status, headers });
}

function unsupported(allow) {
  return new Response(null, { status: 405, headers: { Allow: allow } });
}

export default {
  async fetch(request, bindings = {}) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\\/$/, '') || '/';
    const { method } = request;
    const apiRequest = path === '/api/demo' || path === '/api/contact';

    if (apiRequest) {
      const allow = path === '/api/demo' ? 'POST, OPTIONS' : 'GET, HEAD, POST, OPTIONS';
      if (method === 'OPTIONS') return new Response(null, { status: 204, headers: { Allow: allow } });
      const api = apiFor(bindings);
      if (path === '/api/demo') return method === 'POST' ? api.demo(request) : unsupported(allow);
      if (method === 'POST') return api.sendContact(request);
      if (method === 'GET') return api.contactStatus();
      if (method === 'HEAD') {
        const response = api.contactStatus();
        return new Response(null, { status: response.status, headers: response.headers });
      }
      return unsupported(allow);
    }

    if (method !== 'GET' && method !== 'HEAD') return unsupported('GET, HEAD');
    if (path === '/about' || path === '/contact') {
      url.pathname = '/';
      url.hash = path.slice(1);
      return Response.redirect(url, 308);
    }

    const assetPath = path === '/' && request.headers.get('RSC') === '1' ? '/index.rsc' : path;
    const asset = Object.hasOwn(assets, assetPath) ? assets[assetPath] : null;
    return staticResponse(asset ?? assets['/404.html'], request, asset ? 200 : 404);
  },
};
`;

await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
await writeFile('dist/server/index.js', entry);
console.log(`Packaged ${Object.keys(assets).length} site resources and both API routes.`);
