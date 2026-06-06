const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const widgetPath = path.join(root, 'app', 'widget.html');
const widget = fs.readFileSync(widgetPath, 'utf8');

const blockedPatterns = [
  { name: 'inline event handlers', pattern: /\son[a-z]+\s*=/i },
  { name: 'unsafe innerHTML usage', pattern: /\.innerHTML\s*=/ },
  { name: 'transition: all', pattern: /transition\s*:\s*all/i },
  { name: 'common mojibake characters', pattern: /[ÂâðŸ]/ },
  { name: 'obvious hardcoded secrets', pattern: /(Bearer\s+[A-Za-z0-9._-]+|api[_-]?key\s*[:=]|access[_-]?token\s*[:=]|client[_-]?secret\s*[:=])/i }
];

const failures = [];

for (const check of blockedPatterns) {
  if (check.pattern.test(widget)) {
    failures.push(check.name);
  }
}

const inlineScripts = Array.from(
  widget.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi),
  (match) => match[1].trim()
).filter(Boolean);

for (let i = 0; i < inlineScripts.length; i += 1) {
  try {
    // Syntax-only validation; the widget still runs inside Zoho's iframe.
    new Function(inlineScripts[i]);
  } catch (err) {
    failures.push(`inline script ${i + 1} syntax error: ${err.message}`);
  }
}

if (failures.length) {
  console.error('Widget quality checks failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Widget quality checks passed (${inlineScripts.length} inline script).`);
