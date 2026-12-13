#!/usr/bin/env node
/* Copies the game (and any web assets) into www/ for Capacitor. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const www = path.join(root, 'www');
if (!fs.existsSync(www)) fs.mkdirSync(www, { recursive: true });

// the whole game lives in one file
fs.copyFileSync(path.join(root, 'splash-match.html'), path.join(www, 'index.html'));

// copy any extra assets the developer drops in (images, sounds)
const assets = ['assets'];
for (const a of assets) {
  const from = path.join(root, a);
  if (fs.existsSync(from)) fs.cpSync(from, path.join(www, a), { recursive: true });
}

console.log('✓ www/ ready:', fs.readdirSync(www).join(', '));
