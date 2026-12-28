#!/usr/bin/env node
/**
 * Write the MCP tool table and the tool count from the server's own manifest.
 *
 * Why (27 Dec 2026): this README said 24 tools while the server had 25, and
 * other listings said 12. Every count was typed by hand. Now the blocks between
 * the `livetennisapi-mcp:` markers are written from tools.manifest.json, the
 * file the livetennisapi-mcp package ships (written from its own tools/list).
 *
 *   node scripts/sync-tools.mjs           # rewrite the blocks from tools.manifest.json
 *   node scripts/sync-tools.mjs --check   # CI: exit 1 when a block is stale or a count is typed
 *   node scripts/sync-tools.mjs --fetch   # refresh tools.manifest.json from SOURCE, then rewrite
 *
 * --check reads only committed files, never the network. Node 20 or newer, no dependencies.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = join(ROOT, 'tools.manifest.json');

// ---- this repository ---------------------------------------------------------
// Zed installs the newest published livetennisapi-mcp (src/lib.rs), so there is no pin.
const SOURCE = { kind: 'npm-latest' };
// Files whose blocks are written. Every listed file is also scanned for a typed count.
const FILES = ['README.md'];
const SCANNED = [...FILES, 'configuration/installation_instructions.md', 'extension.toml'];
// -------------------------------------------------------------------------------

const PLAN_LABEL = { NONE: 'No key needed', FREE: 'Free', BASIC: 'Basic or any History plan', PRO: 'Pro', ULTRA: 'Ultra' };
const PLAN_ORDER = ['NONE', 'FREE', 'BASIC', 'PRO', 'ULTRA'];
const WORDS = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty';
const TYPED_COUNT = new RegExp(`\\b(\\d+|(?:${WORDS})(?:[- ](?:${WORDS}))?)\\s+(?:read-only\\s+)?(?:MCP\\s+)?tools\\b`, 'i');
const BLOCK = /<!-- livetennisapi-mcp:([a-z-]+) begin[^>]*-->\n[\s\S]*?<!-- livetennisapi-mcp:\1 end -->/g;

function readManifest() {
  const m = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  if (!/^\d+\.\d+\.\d+$/.test(m.version ?? '')) throw new Error(`tools.manifest.json: version ${m.version} is not x.y.z`);
  if (!Array.isArray(m.tools) || m.count !== m.tools.length || !m.count) throw new Error('tools.manifest.json: count is not the length of tools');
  for (const t of m.tools) {
    if (!/^[a-z][a-z0-9_]*$/.test(t.name) || !t.title || !PLAN_LABEL[t.plan]) throw new Error(`tools.manifest.json: bad tool ${JSON.stringify(t)}`);
  }
  return m;
}

const RENDER = {
  // The count sentence and the table, for a README.
  table(m) {
    const rows = m.tools.map((t) => `| \`${t.name}\` | ${t.title} | ${PLAN_LABEL[t.plan]} |`);
    return [
      `All ${m.count} tools are read-only. A tool above your plan is not an error. It answers with a plain-English note naming the plan it needs.`,
      '',
      '| Tool | Title | Plan |',
      '|------|-------|------|',
      ...rows,
      '',
      `Generated from the tool list of \`livetennisapi-mcp\` ${m.version}.`,
    ].join('\n');
  },
  // The plan of every tool, grouped, for a model's context file.
  plans(m) {
    const lines = [`- The server has ${m.count} read-only tools. A tool above the key's plan answers with a plain-English note naming the plan. Relay it as it is. Per plan:`];
    for (const plan of PLAN_ORDER) {
      const names = m.tools.filter((t) => t.plan === plan).map((t) => `\`${t.name}\``);
      if (names.length) lines.push(`  - ${PLAN_LABEL[plan]}: ${names.join(', ')}`);
    }
    return lines.join('\n');
  },
};

function rewrite(text, m, file) {
  let seen = 0;
  const out = text.replace(BLOCK, (whole, name) => {
    seen += 1;
    if (!RENDER[name]) throw new Error(`${file}: unknown block livetennisapi-mcp:${name}`);
    const begin = `<!-- livetennisapi-mcp:${name} begin (written by scripts/sync-tools.mjs from tools.manifest.json, do not edit) -->`;
    return `${begin}\n${RENDER[name](m)}\n<!-- livetennisapi-mcp:${name} end -->`;
  });
  if (!seen) throw new Error(`${file}: no livetennisapi-mcp block`);
  return out;
}

/** Typed counts outside the generated blocks. */
function typedCounts(text) {
  const outside = text.replace(BLOCK, '');
  return outside.split('\n').filter((line) => TYPED_COUNT.test(line));
}

function satisfies(version, spec) {
  const v = version.split('.').map(Number);
  const exact = /^(\d+)\.(\d+)\.(\d+)$/.exec(spec);
  if (exact) return spec === version;
  const caret = /^\^(\d+)\.(\d+)\.(\d+)$/.exec(spec);
  if (!caret) throw new Error(`unsupported version spec ${spec}`);
  const floor = caret.slice(1).map(Number);
  if (v[0] !== floor[0]) return false;
  for (let i = 1; i < 3; i++) { if (v[i] !== floor[i]) return v[i] > floor[i]; }
  return true;
}

function pinnedSpec() {
  if (SOURCE.kind !== 'npm-pin') return null;
  return SOURCE.read(JSON.parse(readFileSync(join(ROOT, SOURCE.file), 'utf8')));
}

/** The manifest file inside an npm tarball (ustar, gzipped). */
function fromTarball(tgz) {
  const tar = gunzipSync(tgz);
  for (let off = 0; off + 512 <= tar.length;) {
    const name = tar.subarray(off, off + 100).toString('utf8').replace(/\0.*$/s, '');
    if (!name) break;
    const size = parseInt(tar.subarray(off + 124, off + 136).toString('utf8').replace(/\0.*$/s, '').trim() || '0', 8);
    if (name === 'package/tools.manifest.json') return tar.subarray(off + 512, off + 512 + size).toString('utf8');
    off += 512 + Math.ceil(size / 512) * 512;
  }
  return null;
}

async function fetchManifest() {
  if (SOURCE.kind === 'hosted') {
    const r = await fetch(SOURCE.url);
    if (!r.ok) throw new Error(`${SOURCE.url} answered ${r.status}`);
    return r.text();
  }
  const meta = await (await fetch('https://registry.npmjs.org/livetennisapi-mcp')).json();
  const spec = SOURCE.kind === 'npm-pin' ? pinnedSpec() : null;
  const versions = Object.keys(meta.versions).filter((v) => /^\d+\.\d+\.\d+$/.test(v) && (!spec || satisfies(v, spec)));
  const newest = SOURCE.kind === 'npm-latest' ? meta['dist-tags'].latest
    : versions.sort((a, b) => a.split('.').map(Number).reduce((d, x, i) => d || x - b.split('.').map(Number)[i], 0)).at(-1);
  if (!newest) throw new Error(`no published version satisfies ${spec}`);
  const tgz = Buffer.from(await (await fetch(meta.versions[newest].dist.tarball)).arrayBuffer());
  const text = fromTarball(tgz);
  if (!text) throw new Error(`livetennisapi-mcp ${newest} ships no tools.manifest.json`);
  return text;
}

async function main() {
  const mode = process.argv[2] ?? '';
  if (mode === '--fetch') {
    writeFileSync(MANIFEST, await fetchManifest());
    console.log('tools.manifest.json refreshed');
  }
  const m = readManifest();
  const spec = pinnedSpec();
  const problems = [];
  if (spec && !satisfies(m.version, spec)) problems.push(`tools.manifest.json is ${m.version}, outside the pin ${spec}`);
  for (const file of FILES) {
    const path = join(ROOT, file);
    const text = readFileSync(path, 'utf8');
    const next = rewrite(text, m, file);
    if (mode === '--check') { if (next !== text) problems.push(`${file}: a generated block is stale`); }
    else if (next !== text) { writeFileSync(path, next); console.log(`wrote ${file}`); }
  }
  for (const file of SCANNED) {
    for (const line of typedCounts(readFileSync(join(ROOT, file), 'utf8'))) problems.push(`${file}: typed tool count: ${line.trim()}`);
  }
  if (problems.length) {
    console.error(problems.join('\n') + '\nRun: node scripts/sync-tools.mjs');
    return 1;
  }
  console.log(`tool blocks match tools.manifest.json (${m.count} tools, ${m.version})`);
  return 0;
}

main().then((code) => process.exit(code), (err) => { console.error('sync-tools:', err.message); process.exit(1); });
