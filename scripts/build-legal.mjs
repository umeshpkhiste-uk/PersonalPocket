#!/usr/bin/env node
// Builds the hosted legal pages (frontend/public/privacy.html, terms.html) from docs/legal/*.md,
// so the Markdown stays the single source. Run by `npm run legal` and scripts/deploy.sh.
// Handles only what those docs use: # / ## headings, paragraphs, "- " lists, **bold**, [links](url).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = [
  ["docs/legal/PRIVACY_POLICY.md", "frontend/public/privacy.html", "Privacy Policy"],
  ["docs/legal/TERMS_AND_CONDITIONS.md", "frontend/public/terms.html", "Terms and Conditions"],
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

export function mdToHtml(md) {
  const out = [];
  let list = false;
  for (const line of md.split("\n")) {
    const t = line.trim();
    if (t.startsWith("- ")) {
      if (!list) out.push("<ul>"), (list = true);
      out.push(`<li>${inline(t.slice(2))}</li>`);
      continue;
    }
    if (list) out.push("</ul>"), (list = false);
    if (!t) continue;
    if (t.startsWith("## ")) out.push(`<h2>${inline(t.slice(3))}</h2>`);
    else if (t.startsWith("# ")) out.push(`<h1>${inline(t.slice(2))}</h1>`);
    else out.push(`<p>${inline(t)}</p>`);
  }
  if (list) out.push("</ul>");
  return out.join("\n");
}

const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · PersonalPocket</title>
<meta name="description" content="${title} for PersonalPocket, the offline, PIN-encrypted personal vault.">
<meta name="color-scheme" content="light dark">
<style>
  :root { --bg: #F6F8FC; --fg: #0F172A; --muted: #475569; --accent: #2563EB; --card: #FFFFFF; --line: rgba(15,23,42,0.08); }
  @media (prefers-color-scheme: dark) { :root { --bg: #0B1220; --fg: #E2E8F0; --muted: #94A3B8; --accent: #60A5FA; --card: #111A2E; --line: rgba(255,255,255,0.08); } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 16px/1.65 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  main { max-width: 760px; margin: 0 auto; padding: 40px 16px 80px; }
  article { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 28px clamp(16px, 4vw, 40px); }
  h1 { font-size: 1.9rem; line-height: 1.25; margin: 0 0 8px; }
  h2 { font-size: 1.15rem; margin: 2em 0 0.4em; }
  p, li { color: var(--muted); } strong { color: var(--fg); }
  a { color: var(--accent); overflow-wrap: anywhere; }
  ul { padding-left: 1.3em; }
  nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; margin-top: 24px; font-size: 0.95rem; }
</style>
</head>
<body>
<main>
<article>
${body}
</article>
<nav><a href="/">Open PersonalPocket</a><a href="/privacy">Privacy Policy</a><a href="/terms">Terms and Conditions</a></nav>
</main>
</body>
</html>
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [src, dest, title] of PAGES) {
    const out = join(root, dest);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, page(title, mdToHtml(readFileSync(join(root, src), "utf8"))));
    console.log(`wrote ${dest}`);
  }
}
