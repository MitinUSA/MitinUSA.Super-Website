import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test } from 'node:test';
import { networkLog } from '../../tools/network-log.mjs';

function page() {
  const session = new EventEmitter();
  const log = networkLog(session);
  const send = (event: string, requestId: string, details = {}) => session.emit(`Network.${event}`, { requestId, ...details });
  const start = (id: string, url = `http://site.test/${id}`) => send('requestWillBeSent', id, { type: 'Image', request: { url } });
  const bytes = () => [...log.requests.values()].reduce((sum, request) => sum + request.bytes, 0);
  return { log, send, start, bytes };
}

test('a request that has not ended keeps the page from being quiet, and is counted once it has', async () => {
  const { log, send, start, bytes } = page();
  start('a');
  let quiet = false;
  const waiting = log.quiet({ idle: 30 }).then(() => { quiet = true; });
  await new Promise(resolve => setTimeout(resolve, 120));
  assert.equal(quiet, false);
  send('loadingFinished', 'a', { encodedDataLength: 5000 });
  await waiting;
  assert.equal(bytes(), 5000);
});

test('a request that never ends is an error that names it, not 0 bytes', async () => {
  const { log, start } = page();
  start('slow.webp');
  await assert.rejects(log.quiet({ idle: 10, limit: 80 }), /Still loading.*slow\.webp/);
});

test('one that is broken off counts with what had come', async () => {
  const { log, send, start, bytes } = page();
  start('a');
  send('dataReceived', 'a', { encodedDataLength: 700 });
  send('loadingFailed', 'a');
  await log.quiet({ idle: 10 });
  assert.equal(bytes(), 700);
});

test('data and blob addresses are not over the wire', async () => {
  const { log, start } = page();
  start('a', 'data:image/gif;base64,AA');
  start('b', 'blob:http://site.test/1');
  await log.quiet({ idle: 10 });
  assert.equal(log.requests.size, 0);
});
