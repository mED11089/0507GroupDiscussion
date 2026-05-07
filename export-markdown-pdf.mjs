import fs from 'node:fs'
import path from 'node:path'
import MarkdownIt from 'markdown-it'
import { chromium } from 'playwright-chromium'

const input = process.argv[2]
const output = process.argv[3]

if (!input || !output) {
  console.error('Usage: node export-markdown-pdf.mjs <input.md> <output.pdf>')
  process.exit(1)
}

const markdown = fs.readFileSync(input, 'utf8')
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
})

const body = md.render(markdown)
const title = path.basename(input, path.extname(input))
const html = `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>
    @page {
      size: A4;
      margin: 16mm 14mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      color: #172033;
      font-family: "Microsoft JhengHei", "Noto Sans TC", "PingFang TC", Arial, sans-serif;
      font-size: 11pt;
      line-height: 1.62;
    }
    h1, h2, h3, h4 {
      color: #10213d;
      line-height: 1.28;
      page-break-after: avoid;
    }
    h1 {
      margin: 0 0 18px;
      padding-bottom: 10px;
      border-bottom: 2px solid #2d6cdf;
      font-size: 23pt;
    }
    h2 {
      margin: 26px 0 10px;
      font-size: 17pt;
    }
    h3 {
      margin: 18px 0 8px;
      font-size: 13.5pt;
    }
    h4 {
      margin: 14px 0 6px;
      font-size: 12pt;
    }
    p, ul, ol, blockquote, table, pre {
      margin-top: 0;
      margin-bottom: 11px;
    }
    ul, ol {
      padding-left: 1.55em;
    }
    li {
      margin: 3px 0;
    }
    blockquote {
      padding: 10px 14px;
      border-left: 4px solid #2d6cdf;
      background: #f4f7fb;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      page-break-inside: avoid;
      font-size: 9.5pt;
    }
    th, td {
      padding: 6px 8px;
      border: 1px solid #cfd7e6;
      vertical-align: top;
    }
    th {
      background: #edf3ff;
      color: #10213d;
      font-weight: 700;
    }
    code {
      padding: 1px 4px;
      border-radius: 3px;
      background: #eef2f7;
      font-family: Consolas, "Courier New", monospace;
      font-size: 0.92em;
    }
    pre {
      overflow-wrap: break-word;
      white-space: pre-wrap;
      padding: 10px 12px;
      border: 1px solid #d8deea;
      border-radius: 4px;
      background: #f7f9fc;
    }
    pre code {
      padding: 0;
      background: transparent;
    }
    a {
      color: #1f5fbf;
      text-decoration: none;
    }
    hr {
      margin: 24px 0;
      border: 0;
      border-top: 1px solid #d8deea;
    }
    strong {
      color: #0f1f38;
    }
  </style>
</head>
<body>
  ${body}
</body>
</html>`

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
await page.setContent(html, { waitUntil: 'load' })
await page.pdf({
  path: output,
  format: 'A4',
  printBackground: true,
  preferCSSPageSize: true,
})
await browser.close()

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
