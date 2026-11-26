import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_DIR = path.resolve(process.cwd(), 'src');

function collectSourceFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(js|jsx)$/.test(entry.name) && !/\.test\.(js|jsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe('Codebase hygiene and real-backend regression guards', () => {
  const sourceFiles = collectSourceFiles(SRC_DIR);

  it('has zero mock API, AI Studio, or old brand leftovers in src/', () => {
    const bannedPatterns = [
      { name: 'old brand name', regex: /learnly/i },
      { name: 'mock panel symbol', regex: /MockPanel|installMock|VITE_USE_MOCK/ },
      { name: 'mock token wording', regex: /\bmock(?:s|ed|ing)?\b/i },
      { name: 'demo password literal', regex: /Seed:DemoPassword|Demo123|Password123!/ },
      { name: 'console.log call', regex: /\bconsole\.log\s*\(/ },
      { name: 'dangerouslySetInnerHTML', regex: /dangerouslySetInnerHTML/ },
    ];

    const violations = [];
    for (const filePath of sourceFiles) {
      const rel = path.relative(process.cwd(), filePath);
      const content = fs.readFileSync(filePath, 'utf8');
      for (const { name, regex } of bannedPatterns) {
        if (regex.test(content)) {
          violations.push(`${rel}: matched ${name}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('restricts localStorage/sessionStorage usage strictly to darsly.session and darsly.attempt.*', () => {
    const storageUsers = [];
    for (const filePath of sourceFiles) {
      const rel = path.relative(process.cwd(), filePath);
      const content = fs.readFileSync(filePath, 'utf8');
      if (/\b(?:localStorage|sessionStorage)\b/.test(content)) {
        storageUsers.push(rel.replace(/\\/g, '/'));
      }
    }

    expect(storageUsers.sort()).toEqual(['src/utils/attemptDraft.js', 'src/utils/session.js']);
  });

  it('contains zero TypeScript files in src/ and no src/mocks directory', () => {
    expect(fs.existsSync(path.join(SRC_DIR, 'mocks'))).toBe(false);
    const tsFiles = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.tsx?$/.test(entry.name)) tsFiles.push(full);
      }
    };
    walk(SRC_DIR);
    expect(tsFiles).toEqual([]);
  });
});
