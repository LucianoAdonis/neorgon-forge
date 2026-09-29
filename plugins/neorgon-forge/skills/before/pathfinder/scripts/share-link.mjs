#!/usr/bin/env node
/**
 * share-link.mjs: build and read Pathfinder share links without the app.
 *
 * Two link formats exist, and the app opens both:
 *   #z=  deflate-raw of the canvas JSON text, base64url, no padding. What the
 *        app's Share button writes, several times shorter than the original.
 *   #s=  base64 of encodeURIComponent(JSON). The original, still read.
 *
 * decode mirrors the app's own reader (js/state.js decodeShareHash, plus the
 * checks ui-panels.js checkShareUrl makes before it opens anything) rather
 * than being lenient: a link this prints is one the app opens, and a link it
 * refuses is one the app refuses too. encode writes #z= unless asked for #s=.
 *
 * Usage:
 *   node share-link.mjs encode <canvas.json | -> [--via name] [--readonly] [--legacy] [--base url]
 *   node share-link.mjs decode <share-url | '#z=...' | '#s=...'>
 *
 * encode prints the link on stdout; decode prints the canvas JSON on stdout.
 * Notes (sizes, a missing ?via=) go to stderr. Nothing is written or sent.
 *
 * Exit: 0 done, 2 unreadable input or a link the app would refuse.
 */

import { readFileSync } from 'node:fs';
import { deflateRawSync, inflateRawSync } from 'node:zlib';

// The app stops inflating a link at this many bytes (js/state.js
// MAX_INFLATED), because deflate expands up to about 1000x.
const MAX_INFLATED = 8_000_000;
const SITE = 'https://pathfinder.neorgon.com/';
// Past this, some chat and ticket tools cut a link short. A soft note only.
const LONG_LINK = 8000;

const USAGE = `usage:
  node share-link.mjs encode <canvas.json | -> [--via name] [--readonly] [--legacy] [--base url]
  node share-link.mjs decode <share-url | '#z=...' | '#s=...'>`;

function fail(msg) {
  console.error(`share-link: ${msg}`);
  process.exit(2);
}

const note = (msg) => console.error(`share-link: ${msg}`);
const size = (n) => (n < 1024 ? `${n} bytes` : `${(n / 1024).toFixed(1)} KB`);

// The app opens a link only when the parsed JSON is an object with blocks
// (checkShareUrl's receive()); anything else is ignored, or "has no map in it".
function countMap(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || !data.blocks) return null;
  const b = data.blocks;
  const blocks = Array.isArray(b) ? b.length : (typeof b === 'object' ? Object.keys(b).length : 0);
  const arrows = Array.isArray(data.arrows) ? data.arrows.length : 0;
  return { blocks, arrows };
}

// ── decode ──────────────────────────────────────────────────────────────────

// The same steps as the app's b64urlToBytes: trim, map the url alphabet back,
// restore the padding, then a strict atob.
function b64urlToBytes(str) {
  const b64 = String(str).trim().replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(atob(b64 + '==='.slice((b64.length + 3) % 4)), 'latin1');
}

function decodeLink(input) {
  const s = String(input).trim();
  const at = s.indexOf('#');
  const hash = at >= 0 ? s.slice(at) : (/^[sz]=/.test(s) ? `#${s}` : '');
  if (!hash) fail('no #z= or #s= payload in that argument');
  if (!/^#[sz]=/.test(hash)) {
    fail(`the app opens a link only when its hash starts with #z= or #s=; this one starts ${JSON.stringify(hash.slice(0, 12))}`);
  }
  const query = at > 0 ? s.slice(0, at) : '';
  // Dot voting appends '&votes=...' after the canvas; base64 never holds '&'.
  const body = hash.slice(3).split('&')[0];
  const kind = hash.slice(0, 3);

  let text;
  if (kind === '#s=') {
    try { text = decodeURIComponent(atob(body)); }
    catch (e) { fail(`not a readable #s= payload (base64 of URI-encoded JSON): ${e.message}`); }
  } else {
    let bytes;
    try { bytes = b64urlToBytes(body); }
    catch (e) { fail(`not a readable #z= payload (base64url): ${e.message}`); }
    let raw;
    try { raw = inflateRawSync(bytes, { maxOutputLength: MAX_INFLATED }); }
    catch (e) {
      if (e instanceof RangeError || e.code === 'ERR_BUFFER_TOO_LARGE') {
        fail(`link payload too large: it inflates past ${MAX_INFLATED} bytes, and the app refuses it`);
      }
      fail(`not a readable #z= payload (deflate-raw): ${e.message}. The link is damaged or cut short`);
    }
    text = new TextDecoder().decode(raw);
  }

  let data;
  try { data = JSON.parse(text); }
  catch (e) {
    // A deflated percent-encoded string is a mistake worth naming: validate.mjs
    // accepts it, the app does not.
    if (kind === '#z=') {
      let pct = false;
      try { JSON.parse(decodeURIComponent(text)); pct = true; } catch { /* not that either */ }
      if (pct) fail('this #z= link inflates to percent-encoded JSON, which the app refuses: deflate the JSON text itself, without encodeURIComponent');
    }
    fail(`the ${kind} payload is not JSON: ${e.message}`);
  }

  const counts = countMap(data);
  if (!counts) fail(`the ${kind} payload has no "blocks": the app opens nothing from it`);
  const via = query ? new URLSearchParams(query.slice(query.indexOf('?') + 1)).get('via') : null;
  note(`${kind} link: ${counts.blocks} block(s), ${counts.arrows} arrow(s), ${size(Buffer.byteLength(text))} of JSON`);
  if (kind === '#z=' && query && !via) {
    note('no ?via= on this link. The arrival counter does not recognise #z= on its own, so this arrival goes uncounted');
  }
  return data;
}

// ── encode ──────────────────────────────────────────────────────────────────

function encodeLink(file, opts) {
  let raw;
  try { raw = readFileSync(file === '-' ? 0 : file, 'utf8'); }
  catch (e) { fail(`could not read ${file}: ${e.message}`); }
  let data;
  try { data = JSON.parse(raw); }
  catch (e) { fail(`not JSON: ${e.message}`); }
  const counts = countMap(data);
  if (!counts) fail('that JSON has no "blocks" (an object keyed by id, or an array): the app would open nothing from the link');

  // Compact, whatever the file's indentation: the link carries every byte.
  const json = JSON.stringify(data);
  const bytes = Buffer.byteLength(json);
  let payload;
  if (opts.legacy) {
    payload = `#s=${btoa(encodeURIComponent(json))}`;
  } else {
    if (bytes > MAX_INFLATED) fail(`the canvas is ${size(bytes)} of JSON, past the ${MAX_INFLATED} bytes the app inflates from a link: hand over the file instead`);
    const z = deflateRawSync(Buffer.from(json, 'utf8'), { level: 9 }).toString('base64url');
    // Prove the round trip the app will make before printing anything.
    if (inflateRawSync(b64urlToBytes(z)).toString('utf8') !== json) fail('internal: the #z= payload did not round-trip');
    payload = `#z=${z}`;
  }

  let base;
  try { base = new URL(opts.base || SITE); }
  catch { fail(`--base is not a URL: ${opts.base}`); }
  if (!/^https?:$/.test(base.protocol)) fail('--base must be an http or https URL');
  // The app's own order: '?readonly&via=share'.
  const params = [];
  if (opts.readonly) params.push('readonly');
  params.push(`via=${opts.via}`);
  const link = `${base.origin}${base.pathname}?${params.join('&')}${payload}`;

  console.log(link);
  note(`${payload.slice(0, 3)} link: ${counts.blocks} block(s), ${counts.arrows} arrow(s), ${size(bytes)} of JSON, ${link.length} characters`);
  if (link.length > LONG_LINK) {
    note(`past about ${LONG_LINK} characters some chat and ticket tools cut a link short. Consider handing over the file, or hosting the JSON and using ?src=`);
  }
}

// ── CLI ─────────────────────────────────────────────────────────────────────

const [cmd, target, ...rest] = process.argv.slice(2);
if (!cmd || !target || !['encode', 'decode'].includes(cmd)) fail(USAGE);

if (cmd === 'decode') {
  if (rest.length) fail(`decode takes one argument\n${USAGE}`);
  console.log(JSON.stringify(decodeLink(target), null, 2));
} else {
  const opts = { via: 'agent', readonly: false, legacy: false, base: null };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--readonly') opts.readonly = true;
    else if (a === '--legacy') opts.legacy = true;
    else if (a === '--via' || a === '--base') {
      if (rest[i + 1] == null) fail(`${a} needs a value`);
      opts[a.slice(2)] = rest[++i];
    } else fail(`unknown option ${a}\n${USAGE}`);
  }
  // The header kit keeps letters, digits, '_' and '-' and cuts at 32. Refuse
  // anything it would rewrite, so the count lands under the name given.
  if (!/^[A-Za-z0-9-]{1,32}$/.test(opts.via)) fail('--via takes 1 to 32 letters, digits or dashes');
  encodeLink(target, opts);
}
