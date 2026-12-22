// Self-updates from GitHub releases. Each release has an update.json (version, size and
// SHA-256 of the exe) signed with a key only the release workflow has. Nothing gets
// installed unless the signature and the hash both check out.
import { spawn } from 'child_process';
import { app, session } from 'electron';
import { createHash, createPublicKey, verify } from 'crypto';
import { createReadStream, createWriteStream, existsSync } from 'fs';
import { copyFile, mkdir, readdir, rename, rm, stat, writeFile } from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';

export interface UpdateState {
  phase: 'off' | 'idle' | 'checking' | 'current' | 'downloading' | 'ready' | 'blocked' | 'failed';
  current: string;
  version?: string;
}

const PUBLIC_KEY = 'MCowBQYDK2VwAyEAX9K0ICXFGr5p7cdtBsqpDozHiXxtLR7PZq7kEGsv4HA=';
const RELEASES = process.env.DRAG_TRAINER_RELEASES || 'https://api.github.com/repos/urmamge/drag-trainer/releases?per_page=50';
const EXE = 'Drag-Trainer.exe';
const CHECK_EVERY_MS = 12 * 3_600_000;
const SMALL_TIMEOUT_MS = 30_000;
const EXE_TIMEOUT_MS = 30 * 60_000;
const MAX_EXE_BYTES = 400_000_000;

// Set when an update has just been started by the version it replaces (see startNewExe).
const REPLACE = 'DRAG_TRAINER_REPLACE';
const REPLACE_ONLY = 'DRAG_TRAINER_REPLACE_ONLY';
const replacing = process.env[REPLACE];
export const onlyReplacing = !!replacing && process.env[REPLACE_ONLY] === '1';
delete process.env[REPLACE];
delete process.env[REPLACE_ONLY];

// The exe this copy was started from. It's only set in the packaged app, so running from source never updates.
const runningExe = process.env.PORTABLE_EXECUTABLE_FILE;
// The exe people double-click.
export const exePath = replacing || runningExe;
const updatesDir = () => path.join(app.getPath('userData'), 'updates');
// Someone might open the app again while the exe is being replaced, so that copy keeps out of the real saved data.
if (onlyReplacing) app.setPath('userData', path.join(updatesDir(), 'profile'));

let state: UpdateState = { phase: exePath ? 'idle' : 'off', current: app.getVersion() };
let listener: (s: UpdateState) => void = () => {};
let timer: NodeJS.Timeout | undefined;
let busy = false;
let readyFile = '';

function set(phase: UpdateState['phase'], version?: string): void {
  state = { phase, current: app.getVersion(), version };
  listener(state);
}

export const updateState = () => state;
export function onUpdateState(fn: (s: UpdateState) => void): void { listener = fn; }

type Version = [number, number, number];
function parse(v: string): Version | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(v);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
const compare = (a: Version, b: Version) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
// v1.0.x is the version without camera features, so it only ever updates to another v1.0.x.
const noCamera = (v: Version) => v[0] === 1 && v[1] === 0;

interface Release { tag_name: string; draft: boolean; prerelease: boolean; assets: { name: string; browser_download_url: string }[] }
interface Manifest { version: string; size: number; sha256: string }

// Its own session, so nothing here is reachable from the page.
async function get(url: string, timeout: number): Promise<Response> {
  const res = await session.fromPartition('updates').fetch(url, {
    headers: { 'User-Agent': 'drag-trainer' }, signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  return res;
}

function newest(releases: Release[]): { release: Release; version: Version } | null {
  const mine = parse(app.getVersion());
  if (!mine) return null;
  let best: { release: Release; version: Version } | null = null;
  for (const release of releases) {
    const version = parse(release.tag_name);
    if (!version || release.draft || release.prerelease || noCamera(version) !== noCamera(mine)) continue;
    // Releases from before the updater have no update.json.
    if (!release.assets.some((a) => a.name === 'update.json')) continue;
    if (compare(version, best?.version ?? mine) > 0) best = { release, version };
  }
  return best;
}

async function readManifest(release: Release, version: Version): Promise<Manifest> {
  const link = (name: string) => {
    const a = release.assets.find((x) => x.name === name);
    if (!a) throw new Error(`${release.tag_name} has no ${name}`);
    return a.browser_download_url;
  };
  const [json, sig] = await Promise.all(['update.json', 'update.json.sig'].map(async (n) => (await get(link(n), SMALL_TIMEOUT_MS)).text()));
  const key = createPublicKey({ key: Buffer.from(PUBLIC_KEY, 'base64'), format: 'der', type: 'spki' });
  if (!verify(null, Buffer.from(json), key, Buffer.from(sig, 'base64'))) throw new Error('update.json has a bad signature');
  const m = JSON.parse(json) as Manifest;
  // The version is signed too, so an old release can't be passed off as a new one.
  if (m.version !== version.join('.') || !(m.size > 0 && m.size < MAX_EXE_BYTES)) throw new Error('update.json is for something else');
  return m;
}

async function matches(file: string, m: Manifest): Promise<boolean> {
  try {
    if ((await stat(file)).size !== m.size) return false;
    const hash = createHash('sha256');
    await pipeline(createReadStream(file), hash);
    return hash.digest('hex') === m.sha256;
  } catch { return false; }
}

async function download(release: Release, m: Manifest): Promise<string> {
  await mkdir(updatesDir(), { recursive: true });
  const file = path.join(updatesDir(), `${m.version}.exe`);
  if (await matches(file, m)) return file;
  const asset = release.assets.find((a) => a.name === EXE);
  if (!asset) throw new Error(`${release.tag_name} has no ${EXE}`);
  const res = await get(asset.browser_download_url, EXE_TIMEOUT_MS);
  if (!res.body) throw new Error('empty download');
  let got = 0;
  await pipeline(
    Readable.fromWeb(res.body as import('stream/web').ReadableStream),
    async function* (chunks: AsyncIterable<Buffer>) {
      for await (const c of chunks) {
        got += c.length;
        if (got > m.size) throw new Error('download is bigger than it should be');
        yield c;
      }
    },
    createWriteStream(file),
  );
  if (!await matches(file, m)) {
    await rm(file, { force: true });
    throw new Error('download doesn\'t match its checksum');
  }
  return file;
}

// Windows keeps the exe locked while the app is open, so it can't replace itself. The new
// exe does it instead: it's started from the updates folder as this copy closes, waits for
// the lock to go and copies itself over the old one.
function startNewExe(env: Record<string, string>): void {
  spawn(readyFile, [], {
    detached: true, stdio: 'ignore', cwd: updatesDir(), env: { ...process.env, [REPLACE]: exePath, ...env },
  }).unref();
}

export async function replaceOldExe(): Promise<void> {
  if (!replacing || !runningExe || !existsSync(replacing)) return;
  const fresh = `${replacing}.new`;
  try {
    await copyFile(runningExe, fresh);
    for (let i = 0; ; i++) {
      try { return await rename(fresh, replacing); } catch (err) {
        if (i >= 60) throw err;
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
  } catch (err) {
    console.error('could not replace the old exe:', err);
    await rm(fresh, { force: true }).catch(() => {});
  }
}

async function canReplace(exe: string): Promise<boolean> {
  try {
    await writeFile(`${exe}.new`, '');
    await rm(`${exe}.new`);
    return true;
  } catch { return false; }
}

export async function checkForUpdate(): Promise<void> {
  if (!exePath || busy || state.phase === 'ready') return;
  busy = true;
  let version: string | undefined;
  try {
    set('checking');
    const found = newest(await (await get(RELEASES, SMALL_TIMEOUT_MS)).json() as Release[]);
    if (!found) return set('current');
    version = found.version.join('.');
    const m = await readManifest(found.release, found.version);
    set('downloading', version);
    const file = await download(found.release, m);
    if (!await canReplace(exePath)) return set('blocked', version);
    readyFile = file;
    set('ready', version);
  } catch (err) {
    console.error('update check failed:', err);
    set('failed', version);
  } finally {
    busy = false;
  }
}

export function setAutoUpdate(on: boolean): void {
  clearInterval(timer);
  if (!on || !exePath) return;
  void checkForUpdate();
  timer = setInterval(() => void checkForUpdate(), CHECK_EVERY_MS);
}

export function restartToUpdate(): void {
  if (state.phase !== 'ready') return;
  // It takes a second or two to unpack, so this copy is gone before the new one needs the lock.
  app.releaseSingleInstanceLock();
  startNewExe({});
  readyFile = '';
  app.quit();
}

// Closing the app with an update waiting puts it in place for next time, without opening a window.
export function replaceOnQuit(): void {
  if (readyFile) startNewExe({ [REPLACE_ONLY]: '1' });
}

// Downloads that have been used. The one this copy is running from is locked, so that goes next time.
export async function removeOldDownloads(): Promise<void> {
  await rm(path.join(updatesDir(), 'profile'), { recursive: true, force: true }).catch(() => {});
  const mine = parse(app.getVersion());
  for (const f of await readdir(updatesDir()).catch(() => [])) {
    const v = parse(f.replace(/\.exe$/, ''));
    if (mine && v && compare(v, mine) <= 0) await rm(path.join(updatesDir(), f), { force: true }).catch(() => {});
  }
}
