const fs = require("fs/promises");
const path = require("path");
const { marked } = require("marked");

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildNav(pages) {
  return `<nav><ul>${pages
    .map((page) => {
      const href = `${encodeURIComponent(page.name)}.html`;
      return `<li><a href="./${href}">${escapeHtml(page.name)}</a></li>`;
    })
    .join("")}</ul></nav>`;
}

async function buildLogs({
  srcDir = path.join(__dirname, "..", "everlight-context", "logs"),
  outDir = path.join(__dirname, "..", "dist", "everlight-context", "logs"),
} = {}) {
  await fs.mkdir(outDir, { recursive: true });

  const files = (await fs.readdir(srcDir)).filter((file) => file.endsWith(".md"));
  const pages = files
    .map((file) => ({
      src: path.join(srcDir, file),
      name: path.basename(file, ".md"),
    }))
    .sort((left, right) => left.name.localeCompare(right.name));

  const navHtml = buildNav(pages);

  for (const page of pages) {
    const markdown = await fs.readFile(page.src, "utf8");
    const body = marked.parse(markdown);
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(page.name)}</title>
  <style>
    body{font-family:system-ui,Segoe UI,Helvetica,Arial,sans-serif;max-width:960px;margin:0 auto;padding:2rem 1rem;line-height:1.6}
    nav{margin-bottom:2rem;padding-bottom:1rem;border-bottom:1px solid #d0d7de}
    nav ul{display:grid;gap:.35rem;padding-left:1.2rem}
    pre{overflow:auto;padding:1rem;background:#f6f8fa;border-radius:8px}
    code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}
    img{max-width:100%;height:auto}
  </style>
</head>
<body>
  ${navHtml}
  <main>${body}</main>
</body>
</html>`;

    const targetPath = path.join(outDir, `${page.name}.html`);
    await fs.writeFile(targetPath, html, "utf8");
  }

  const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>EverLight Context Logs</title>
</head>
<body>
  <h1>EverLight Context Logs</h1>
  ${navHtml}
</body>
</html>`;

  await fs.writeFile(path.join(outDir, "index.html"), indexHtml, "utf8");
  return { count: pages.length, outDir };
}

if (require.main === module) {
  buildLogs()
    .then(({ count, outDir }) => {
      console.log(`Built ${count} log pages into ${outDir}`);
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}

module.exports = { buildLogs };
