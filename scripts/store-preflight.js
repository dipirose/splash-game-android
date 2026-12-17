#!/usr/bin/env node
// Play Store preflight: reports every launch gate that can be checked from the
// repo, so nothing ships half-configured. Run: npm run preflight
//
// PASS = done, WARN = manual step outside the repo, FAIL = must fix before upload.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PRIVACY_URL = process.env.PRIVACY_URL ||
  'https://dipirose.github.io/splash-game-android/privacy.html';
const TEST_PREFIX = 'ca-app-pub-3940256099942544';
const rows = [];
const add = (name, status, detail) => rows.push({ name, status, detail });
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = p => fs.existsSync(path.join(ROOT, p));
const pngSize = p => {
  const b = fs.readFileSync(path.join(ROOT, p));
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

async function privacyUrl() {
  try {
    const res = await fetch(PRIVACY_URL, { redirect: 'follow', signal: AbortSignal.timeout(8000) });
    if (res.ok) add('Privacy policy URL', 'PASS', PRIVACY_URL + ' → ' + res.status);
    else add('Privacy policy URL', 'FAIL', PRIVACY_URL + ' → ' + res.status +
      '  (push the repo, then GitHub → Settings → Pages → Deploy from branch master / root)');
  } catch (e) {
    add('Privacy policy URL', 'FAIL', PRIVACY_URL + ' → ' + (e && e.message ? e.message : 'unreachable'));
  }
}

(async () => {
  // ---- privacy policy ----
  if (exists('privacy.html')) {
    const page = read('privacy.html');
    const placeholder = /your email address here|TODO before publishing/i.test(page);
    add('Privacy page file', placeholder ? 'FAIL' : 'PASS',
      placeholder ? 'privacy.html still contains a placeholder' : 'privacy.html is complete');
  } else {
    add('Privacy page file', 'FAIL', 'privacy.html is missing');
  }
  if (exists('terms.html')) {
    const page = read('terms.html');
    const placeholder = /your email address here|TODO before publishing/i.test(page);
    add('Terms page file', placeholder ? 'FAIL' : 'PASS',
      placeholder ? 'terms.html still contains a placeholder' : 'terms.html is complete');
  } else {
    add('Terms page file', 'FAIL', 'terms.html is missing');
  }
  if (exists('NOTICE.md')) {
    add('Third-party notices', 'PASS', 'NOTICE.md present');
  } else {
    add('Third-party notices', 'FAIL', 'NOTICE.md is missing');
  }
  await privacyUrl();

  // ---- AdMob ----
  const manifest = read('android/app/src/main/AndroidManifest.xml');
  const appId = (manifest.match(/ads\.APPLICATION_ID"\s+android:value="([^"]+)"/) || [])[1] || '';
  const appIsTest = appId.startsWith(TEST_PREFIX);
  add('AdMob App ID', appId ? (appIsTest ? 'FAIL' : 'PASS') : 'FAIL',
    appId ? appId + (appIsTest ? '  (Google TEST id — ads earn nothing)' : '') : 'missing from AndroidManifest.xml');

  const game = read('splash-match.html');
  const unit = (game.match(/rewardedAdUnit:\s*'([^']+)'/) || [])[1] || '';
  const unitIsTest = unit.startsWith(TEST_PREFIX);
  const testing = /testing:\s*true/.test(game);
  add('Rewarded ad unit', unit ? (unitIsTest ? 'FAIL' : 'PASS') : 'FAIL',
    unit ? unit + (unitIsTest ? '  (Google TEST unit)' : '') : 'missing from splash-match.html');
  add('ADS.testing flag', testing ? 'FAIL' : 'PASS', testing ? 'still true — set false before launch' : 'false');

  // ---- monetization products ----
  const productIds = ['coins_chest', 'coin_vault', 'gems_pouch', 'gems_satchel', 'gems_chest', 'starter_pack', 'pass_premium', 'piggy_bank'];
  const hasProducts = productIds.every(id => game.includes(id));
  add('In-app product ids in app', hasProducts ? 'PASS' : 'FAIL',
    hasProducts ? productIds.join(', ') : 'product ids missing');
  add('In-app products in Play Console', 'WARN',
    'create all 8 ids at the listed prices — cannot be verified from the repo');

  // ---- release bundle ----
  const gradle = read('android/app/build.gradle');
  const vc = (gradle.match(/versionCode\s+(\d+)/) || [])[1];
  const vn = (gradle.match(/versionName\s+"([^"]+)"/) || [])[1];
  const aab = 'android/app/build/outputs/bundle/release/app-release.aab';
  if (exists(aab)) {
    const size = (fs.statSync(path.join(ROOT, aab)).size / 1048576).toFixed(2);
    add('Signed AAB', 'PASS', aab + '  v' + vn + ' (' + vc + '), ' + size + ' MB');
  } else {
    add('Signed AAB', 'FAIL', 'run npm run build:release');
  }
  if (exists('android/splash-match.keystore') && exists('android/keystore.properties')) {
    add('Upload keystore', 'PASS', 'android/splash-match.keystore (gitignored — back it up)');
  } else {
    add('Upload keystore', 'FAIL', 'android/splash-match.keystore or keystore.properties missing');
  }

  // ---- web copy ----
  const same = exists('www/index.html') &&
    fs.readFileSync(path.join(ROOT, 'www/index.html')).equals(fs.readFileSync(path.join(ROOT, 'splash-match.html')));
  add('www in sync', same ? 'PASS' : 'FAIL', same ? 'www/index.html matches splash-match.html' : 'run npm run sync');

  // ---- store assets ----
  try {
    const icon = pngSize('store-assets/play-icon-512.png');
    const feature = pngSize('store-assets/feature-graphic-1024x500.png');
    const shots = fs.readdirSync(path.join(ROOT, 'store-assets/screenshots'))
      .filter(f => /\.png$/i.test(f)).map(f => 'store-assets/screenshots/' + f);
    const shotsOk = shots.length >= 2 && shots.every(p => {
      const s = pngSize(p);
      const r = s.w / s.h;
      return s.w >= 320 && s.h >= 320 && r >= 0.56 && r <= 1.79;
    });
    add('App icon', icon.w === 512 && icon.h === 512 ? 'PASS' : 'FAIL', icon.w + '×' + icon.h);
    add('Feature graphic', feature.w === 1024 && feature.h === 500 ? 'PASS' : 'FAIL', feature.w + '×' + feature.h);
    add('Screenshots', shotsOk ? 'PASS' : 'FAIL', shots.length + ' phone screenshots');
  } catch (e) {
    add('Store assets', 'FAIL', 'missing icon/feature/screenshots');
  }

  // ---- lint ----
  const lintFile = 'android/app/build/reports/lint-results-debug.txt';
  if (exists(lintFile)) {
    const txt = read(lintFile);
    const m = txt.match(/(\d+) errors?, (\d+) warnings?/);
    if (m) add('Android lint', Number(m[1]) === 0 ? 'PASS' : 'FAIL', m[1] + ' errors, ' + m[2] + ' warnings');
  } else {
    add('Android lint', 'WARN', 'not run yet: gradlew lintDebug');
  }

  // ---- manual Play Console items ----
  add('Developer contact email', 'WARN', 'set in Play Console → Setup (also referenced by the policy)');
  add('Internal test on hardware', 'WARN', 'upload the AAB to Internal testing and install it');

  // ---- report ----
  const pad = Math.max(...rows.map(r => r.name.length));
  for (const r of rows) {
    console.log((r.status === 'PASS' ? '✓' : r.status === 'WARN' ? '!' : '✗') + ' ' +
      r.name.padEnd(pad) + '  ' + r.detail);
  }
  const fails = rows.filter(r => r.status === 'FAIL').length;
  const warns = rows.filter(r => r.status === 'WARN').length;
  console.log('\n' + (fails ? fails + ' blocking item(s), ' : 'No blocking items, ') + warns + ' manual step(s).');
  process.exit(fails ? 1 : 0);
})();
