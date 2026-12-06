import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const segment = Buffer.from([0x47, 0x40, 0x00, 0x10, 0x00, 0x00, 0x00, 0x00]);
const playlist = '#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:6\n#EXT-X-MEDIA-SEQUENCE:0\n#EXTINF:6.0,\nsegment0.ts\n#EXT-X-ENDLIST\n';
const server = createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.url === '/live/index.m3u8') {
    res.writeHead(200, { 'Content-Type': 'application/vnd.apple.mpegurl' });
    res.end(playlist);
  } else if (req.url === '/live/segment0.ts') {
    res.writeHead(200, { 'Content-Type': 'video/mp2t' });
    res.end(segment);
  } else {
    res.writeHead(404);
    res.end('not found');
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
try {
  const address = server.address();
  const base = `http://127.0.0.1:${address.port}`;
  const manifestResponse = await fetch(`${base}/live/index.m3u8`);
  assert.equal(manifestResponse.status, 200, 'mock HLS manifest should return HTTP 200');
  assert.match(manifestResponse.headers.get('content-type') || '', /mpegurl/);
  assert.equal(manifestResponse.headers.get('access-control-allow-origin'), '*');
  const manifest = await manifestResponse.text();
  assert.match(manifest, /^#EXTM3U/m);
  assert.match(manifest, /segment0\.ts/);

  const segmentResponse = await fetch(`${base}/live/segment0.ts`);
  assert.equal(segmentResponse.status, 200, 'mock HLS segment should return HTTP 200');
  assert.equal(segmentResponse.headers.get('access-control-allow-origin'), '*');
  assert.deepEqual(Buffer.from(await segmentResponse.arrayBuffer()), segment);

  const player = await readFile('src/components/VideoPlayer.tsx', 'utf8');
  assert.match(player, /Hls\.Events\.MANIFEST_PARSED/, 'player should handle parsed HLS manifests');
  assert.match(player, /player-hls/, 'player should report HLS diagnostics');
  assert.match(player, /canPlayType\('application\/vnd\.apple\.mpegurl'\)/, 'player should check native HLS support');
  assert.match(player, /unsupported playback engine/, 'player should show a clear unsupported-engine error');

  console.log('PASS: mock HLS manifest HTTP/CORS');
  console.log('PASS: mock HLS segment HTTP/CORS and bytes');
  console.log('PASS: player HLS diagnostics and native fallback checks');
} finally {
  await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
}
