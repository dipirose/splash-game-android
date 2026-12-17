#!/usr/bin/env node
// Point the game at your own AdMob ids in one step.
//
//   node scripts/set-admob-ids.js --app ca-app-pub-1234567890123456~1234567890 \
//                                --unit ca-app-pub-1234567890123456/1234567890 --live
//
// --app   AdMob App ID (admob.google.com → your app → App settings)
// --unit  Rewarded ad unit id (AdMob → Ad units → Rewarded)
// --live  also flip ADS.testing to false (do this only after the ids are real)
// --dry-run  show what would change without writing
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const manifestPath = path.join(ROOT, 'android/app/src/main/AndroidManifest.xml');
const gamePath = path.join(ROOT, 'splash-match.html');

const argv = process.argv.slice(2);
const arg = name => {
  const i = argv.indexOf('--' + name);
  return i >= 0 ? argv[i + 1] : null;
};
const has = name => argv.includes('--' + name);

const appId = arg('app');
const unitId = arg('unit');
const live = has('live');
const dry = has('dry-run');

const APP_RE = /^ca-app-pub-\d{10,20}~\d{6,20}$/;
const UNIT_RE = /^ca-app-pub-\d{10,20}\/\d{6,20}$/;

if (!appId && !unitId) {
  console.log('Usage: node scripts/set-admob-ids.js --app ca-app-pub-…~… --unit ca-app-pub-…/… [--live] [--dry-run]');
  process.exit(2);
}
if (appId && !APP_RE.test(appId)) {
  console.error('✗ --app is not a valid AdMob App ID (expected ca-app-pub-…~…)');
  process.exit(2);
}
if (unitId && !UNIT_RE.test(unitId)) {
  console.error('✗ --unit is not a valid rewarded ad unit (expected ca-app-pub-…/…)');
  process.exit(2);
}

let changed = 0;

if (appId) {
  const src = fs.readFileSync(manifestPath, 'utf8');
  const out = src.replace(
    /(android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"\s+android:value=")[^"]+(")/,
    '$1' + appId + '$2'
  );
  if (out === src) {
    console.error('✗ could not find the AdMob App ID entry in AndroidManifest.xml');
    process.exit(1);
  }
  if (!dry) fs.writeFileSync(manifestPath, out);
  console.log((dry ? 'would set' : '✓ set') + ' AdMob App ID in AndroidManifest.xml → ' + appId);
  changed++;
}

if (unitId) {
  const src = fs.readFileSync(gamePath, 'utf8');
  const out = src.replace(/(rewardedAdUnit:\s*')[^']+(')/, '$1' + unitId + '$2');
  if (out === src) {
    console.error('✗ could not find rewardedAdUnit in splash-match.html');
    process.exit(1);
  }
  if (!dry) fs.writeFileSync(gamePath, out);
  console.log((dry ? 'would set' : '✓ set') + ' rewarded ad unit in splash-match.html → ' + unitId);
  changed++;
}

if (live) {
  const src = fs.readFileSync(gamePath, 'utf8');
  const out = src.replace(/testing:\s*true/, 'testing: false');
  if (out === src) {
    console.log('ADS.testing was already false');
  } else {
    if (!dry) fs.writeFileSync(gamePath, out);
    console.log((dry ? 'would set' : '✓ set') + ' ADS.testing → false');
    changed++;
  }
}

if (!changed) console.log('Nothing changed.');
if (!dry) console.log('\nNext: npm run build:release   (syncs the game and rebuilds the signed AAB)');
