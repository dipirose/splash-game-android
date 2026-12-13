#!/usr/bin/env node
// Builds the Android app: syncs the game into the Android assets first, then runs
// Gradle with the right JAVA_HOME and SDK paths, so nobody has to paste env vars.
//
//   npm run build:release   → signed .aab for the Play Store (versionCode bumps itself)
//   npm run build:debug     → installable .apk for sideloading / testing
//
// Overrides if the tools move: JAVA_HOME, ANDROID_HOME (or ANDROID_SDK_ROOT), SPLASH_TOOLS.
const { execFileSync, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const androidDir = path.join(root, 'android');
const buildGradle = path.join(androidDir, 'app', 'build.gradle');
const keystoreProps = path.join(androidDir, 'keystore.properties');
const toolsDir = process.env.SPLASH_TOOLS ||
  path.join(process.env.LOCALAPPDATA || process.env.HOME || '', 'SplashBuild');
const mode = process.argv[2] === 'debug' ? 'debug' : 'release';
const task = mode === 'debug' ? 'assembleDebug' : 'bundleRelease';
const outFile = mode === 'debug'
  ? path.join(androidDir, 'app/build/outputs/apk/debug/app-debug.apk')
  : path.join(androidDir, 'app/build/outputs/bundle/release/app-release.aab');

function die(msg) {
  console.error('\n✗ ' + msg + '\n');
  process.exit(1);
}

// Take the highest major version, not the last name alphabetically: jdk-9 sorts
// after jdk-21 as a string, which would pick the wrong one.
function majorVersion(name) {
  const m = name.match(/jdk-?(\d+)/i);
  return m ? Number(m[1]) : 0;
}
function findJdk() {
  if (process.env.JAVA_HOME && fs.existsSync(path.join(process.env.JAVA_HOME, 'bin', 'java.exe'))) {
    return process.env.JAVA_HOME;
  }
  if (!fs.existsSync(toolsDir)) return null;
  const jdks = fs.readdirSync(toolsDir)
    .filter(d => fs.existsSync(path.join(toolsDir, d, 'bin', 'java.exe')))
    .sort((a, b) => majorVersion(b) - majorVersion(a));
  return jdks.length ? path.join(toolsDir, jdks[0]) : null;
}

function findSdk() {
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    path.join(toolsDir, 'android-sdk')
  ].filter(Boolean);
  const withPlatforms = candidates.filter(p => fs.existsSync(path.join(p, 'platforms')));
  if (!withPlatforms.length) return null;
  // prefer an SDK that actually has the compile SDK this project needs
  const need = compileSdkOf();
  return withPlatforms.find(p => fs.existsSync(path.join(p, 'platforms', 'android-' + need))) || withPlatforms[0];
}

function compileSdkOf() {
  try {
    const vars = fs.readFileSync(path.join(androidDir, 'variables.gradle'), 'utf8');
    const m = vars.match(/compileSdkVersion\s*=\s*(\d+)/);
    return m ? m[1] : '36';
  } catch (e) { return '36'; }
}

const jdk = findJdk();
const sdk = findSdk();
if (!jdk) die('No JDK found. Install Temurin 21 into ' + toolsDir + ', or set JAVA_HOME.');
if (!sdk) die('No Android SDK found. Install it into ' + toolsDir + '\\android-sdk, or set ANDROID_HOME.');
const jdkMajor = majorVersion(path.basename(jdk));
if (jdkMajor && jdkMajor < 21) {
  die(path.basename(jdk) + ' is too old: Capacitor 8 compiles with Java 21.');
}
if (mode === 'release' && !fs.existsSync(keystoreProps)) {
  die('Release needs ' + keystoreProps + ' with the keystore passwords, otherwise the .aab is unsigned.');
}

console.log('mode: ' + mode);
console.log('JDK:  ' + jdk);
console.log('SDK:  ' + sdk);

// Keep android/local.properties pointing at the SDK we just found, so a stale path
// copied from another machine can never send Gradle to the wrong folder.
const localProps = path.join(androidDir, 'local.properties');
const sdkDirLine = 'sdk.dir=' + sdk.replace(/\\/g, '\\\\').replace(/:/g, '\\:');
let localText = '';
try { localText = fs.readFileSync(localProps, 'utf8'); } catch (e) {}
if (localText.trim() !== sdkDirLine) {
  fs.writeFileSync(localProps, sdkDirLine + '\n');
  console.log('     wrote android/local.properties');
}

// 1. copy the game into www/ and into the Android project
console.log('\n▶ syncing the game into www/ and android/');
if (!fs.existsSync(path.join(root, 'node_modules'))) die('node_modules is missing. Run "npm install" first.');
execFileSync(process.execPath, [path.join(__dirname, 'sync-web.js')], { cwd: root, stdio: 'inherit' });
const capBin = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'cap.cmd' : 'cap');
execFileSync(capBin, ['sync', 'android'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });

// the synced copy must be current, or we ship an old game
const shipped = path.join(androidDir, 'app/src/main/assets/public/index.html');
const wwwGame = path.join(root, 'www/index.html');
if (!fs.existsSync(shipped)) die('Sync did not produce ' + shipped);
if (!fs.readFileSync(shipped).equals(fs.readFileSync(wwwGame))) {
  die('Android assets do not match www/index.html — run the sync again.');
}

// 2. release only: Play rejects an upload whose versionCode is not higher than the
// last one, so raise it here instead of remembering to edit the file.
let versionCode = null;
if (mode === 'release') {
  const src = fs.readFileSync(buildGradle, 'utf8');
  const m = src.match(/versionCode\s+(\d+)/);
  if (!m) die('Could not find "versionCode N" in ' + buildGradle);
  versionCode = Number(m[1]) + 1;
  fs.writeFileSync(buildGradle, src.replace(/(versionCode\s+)\d+/, '$1' + versionCode));
  console.log('\n▶ versionCode ' + m[1] + ' → ' + versionCode);
}

// 3. build
console.log('\n▶ gradle ' + task + '\n');
const gradlew = path.join(androidDir, process.platform === 'win32' ? 'gradlew.bat' : 'gradlew');
if (!fs.existsSync(gradlew)) die('Missing ' + gradlew + ' — run "npx cap sync android".');
try {
  execSync('"' + gradlew + '" ' + task, {
    cwd: androidDir,
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      JAVA_HOME: jdk,
      ANDROID_HOME: sdk,
      ANDROID_SDK_ROOT: sdk,
      PATH: path.join(jdk, 'bin') + path.delimiter + (process.env.PATH || '')
    }
  });
} catch (e) {
  const extra = mode === 'release' && versionCode
    ? '\n  versionCode was already raised to ' + versionCode + '; the next run will use ' + (versionCode + 1) + '.'
    : '';
  die('Gradle failed (exit ' + (e.status == null ? '?' : e.status) + '). The build output above says why.' + extra);
}

if (!fs.existsSync(outFile)) die('Gradle reported success but ' + outFile + ' is missing.');
const mb = (fs.statSync(outFile).size / 1048576).toFixed(2);
console.log('\n✓ ' + (mode === 'debug' ? 'debug APK' : 'release bundle') + ': ' + outFile + ' (' + mb + ' MB)');
if (mode === 'release') console.log('  versionCode ' + versionCode + ' — upload this file in the Play Console (App bundle).');
else console.log('  Sideload it with: adb install -r "' + outFile + '"');
