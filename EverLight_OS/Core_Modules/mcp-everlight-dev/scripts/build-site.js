const fs = require("fs/promises");
const path = require("path");
const { buildLogs } = require("./build-logs");

const projectRoot = path.join(__dirname, "..");
const distDir = path.join(projectRoot, "dist");

async function copyIntoDist(sourceRelativePath, destinationRelativePath = sourceRelativePath) {
  const sourcePath = path.join(projectRoot, sourceRelativePath);
  const destinationPath = path.join(distDir, destinationRelativePath);
  await fs.cp(sourcePath, destinationPath, { recursive: true });
}

async function buildSite() {
  await fs.rm(distDir, { recursive: true, force: true });
  await fs.mkdir(distDir, { recursive: true });

  await copyIntoDist("index.html");
  await copyIntoDist("robots.txt");
  await copyIntoDist("assets");
  await copyIntoDist("js");
  await copyIntoDist("everlight-context");

  await fs.mkdir(path.join(distDir, "data"), { recursive: true });
  const rawUiRecords = await fs.readFile(
    path.join(projectRoot, "data", "data_records.json"),
    "utf8",
  );
  const uiRecords = JSON.parse(rawUiRecords);
  const availableLogFiles = new Set(
    (await fs.readdir(path.join(projectRoot, "everlight-context", "logs"))).filter((file) =>
      file.endsWith(".md"),
    ),
  );
  const publishableRecords = uiRecords.filter((record) => availableLogFiles.has(record.filename));
  await fs.writeFile(
    path.join(distDir, "data", "records.json"),
    JSON.stringify(publishableRecords, null, 2),
    "utf8",
  );

  const result = await buildLogs({
    srcDir: path.join(projectRoot, "everlight-context", "logs"),
    outDir: path.join(distDir, "everlight-context", "logs"),
  });

  return {
    distDir,
    logCount: result.count,
    uiRecordCount: publishableRecords.length,
    skippedUiRecords: uiRecords.length - publishableRecords.length,
  };
}

if (require.main === module) {
  buildSite()
    .then(({ distDir: outputDir, logCount, uiRecordCount, skippedUiRecords }) => {
      console.log(
        `Built site into ${outputDir} with ${logCount} rendered logs, ${uiRecordCount} UI records, and ${skippedUiRecords} skipped records.`,
      );
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}

module.exports = { buildSite };
