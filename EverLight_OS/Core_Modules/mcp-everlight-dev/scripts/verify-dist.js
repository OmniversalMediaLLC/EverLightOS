const fs = require("fs/promises");
const path = require("path");

const projectRoot = path.join(__dirname, "..");
const distDir = path.join(projectRoot, "dist");

async function ensureExists(relativePath) {
  const absolutePath = path.join(distDir, relativePath);
  await fs.access(absolutePath);
  return absolutePath;
}

async function verifyDist() {
  const requiredPaths = [
    "index.html",
    "robots.txt",
    path.join("assets", "styles.css"),
    path.join("js", "app.js"),
    path.join("data", "records.json"),
    path.join("everlight-context", "manifest.json"),
    path.join("everlight-context", "index.json"),
    path.join("everlight-context", "records.json"),
    path.join("everlight-context", "logs", "index.html"),
  ];

  for (const requiredPath of requiredPaths) {
    await ensureExists(requiredPath);
  }

  const rawRecords = await fs.readFile(path.join(distDir, "data", "records.json"), "utf8");
  const records = JSON.parse(rawRecords);
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error("dist/data/records.json did not contain any UI records.");
  }

  for (const record of records) {
    const htmlName = `${path.basename(record.filename || "", ".md")}.html`;
    await ensureExists(path.join("everlight-context", "logs", htmlName));
  }

  const rawIndex = await fs.readFile(
    path.join(distDir, "everlight-context", "index.json"),
    "utf8",
  );
  const indexEntries = JSON.parse(rawIndex);
  if (!Array.isArray(indexEntries) || indexEntries.length === 0) {
    throw new Error("dist/everlight-context/index.json did not contain any crawl entries.");
  }

  return {
    uiRecords: records.length,
    indexedLogs: indexEntries.length,
  };
}

if (require.main === module) {
  verifyDist()
    .then(({ uiRecords, indexedLogs }) => {
      console.log(`Verified dist output: ${uiRecords} UI records, ${indexedLogs} indexed logs.`);
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}

module.exports = { verifyDist };
