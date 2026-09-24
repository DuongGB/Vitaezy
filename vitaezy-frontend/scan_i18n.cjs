const fs = require('fs');
const path = require('path');

const VI_REGEX = /[\u00C0-\u024F\u1EA0-\u1EF9]/;

function scan(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      scan(full);
    } else if (f.endsWith('.tsx')) {
      const content = fs.readFileSync(full, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;
        if (!VI_REGEX.test(trimmed)) return;
        
        // Remove occurrences of t('...', '...') from consideration
        const withoutT = trimmed.replace(/t\([^)]+\)/g, '');
        if (VI_REGEX.test(withoutT)) {
          console.log(`${path.relative('e:/Vitaezy/vitaezy-frontend', full)}:${idx + 1}: ${trimmed}`);
        }
      });
    }
  }
}

console.log('=== PORTFOLIO COMPONENTS ===');
scan('e:/Vitaezy/vitaezy-frontend/src/features/portfolio/components');
console.log('=== CV COMPONENTS ===');
scan('e:/Vitaezy/vitaezy-frontend/src/features/cv/components');
