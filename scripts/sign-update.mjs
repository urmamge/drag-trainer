// Writes update.json (what the app's updater reads) next to the exe and signs it.
// Usage: UPDATE_SIGNING_KEY=<private key pem> node scripts/sign-update.mjs <folder with the exe>
import { createHash, createPrivateKey, createPublicKey, sign } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] ?? 'release';
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
if (process.env.GITHUB_REF_TYPE === 'tag' && process.env.GITHUB_REF_NAME !== `v${version}`) {
  throw new Error(`Tag ${process.env.GITHUB_REF_NAME} doesn't match version ${version} in package.json`);
}
const key = createPrivateKey(process.env.UPDATE_SIGNING_KEY ?? '');
const pub = createPublicKey(key).export({ type: 'spki', format: 'der' }).toString('base64');
if (!readFileSync('src/update.ts', 'utf8').includes(pub)) throw new Error("Signing key doesn't match the public key in src/update.ts");

const exe = readFileSync(join(dir, 'Drag-Trainer.exe'));
const json = JSON.stringify({ version, size: exe.length, sha256: createHash('sha256').update(exe).digest('hex') });
writeFileSync(join(dir, 'update.json'), json);
writeFileSync(join(dir, 'update.json.sig'), sign(null, Buffer.from(json), key).toString('base64'));
console.log(`signed ${json}`);
