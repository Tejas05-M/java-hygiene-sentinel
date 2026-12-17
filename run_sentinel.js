const path = require('node:path');
const fs = require('node:fs');
const { scanWatchedFiles } = require('./agents/scannerAgent');
const { reviewJavaFile } = require('./agents/reviewerAgent');
const { appendLog, recordAuditResult } = require('./agents/reporterAgent');

const WATCHED_DIR = path.join(__dirname, 'watched_code');
const TRACKER_PATH = path.join(__dirname, 'progress_tracker.json');
const REPORT_PATH = path.join(__dirname, 'morning_report.md');
const LOG_PATH = path.join(__dirname, 'night_audit.log');
const CYCLE_INTERVAL_MS = 10 * 60 * 1000;

let isRunning = true;

process.on('SIGINT', () => {
  isRunning = false;
  appendLog(LOG_PATH, 'Shutdown signal received. Exiting gracefully.');
  process.exit(0);
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runSingleCycle() {
  const scan = scanWatchedFiles(WATCHED_DIR, TRACKER_PATH);
  appendLog(LOG_PATH, `Cycle ${scan.cycleCount}: ScannerAgent found ${scan.pendingFiles.length} pending Java file(s).`);

  for (const filePath of scan.pendingFiles) {
    if (!isRunning) {
      break;
    }
    const fileName = path.basename(filePath);
    appendLog(LOG_PATH, `Cycle ${scan.cycleCount}: Handing ${fileName} to ReviewerAgent...`);
    const review = await reviewJavaFile(filePath);
    recordAuditResult(review, scan.cycleCount, {
      reportPath: REPORT_PATH,
      logPath: LOG_PATH,
      trackerPath: TRACKER_PATH
    });
  }

  const nextCycle = scan.cycleCount + 1;
  fs.writeFileSync(TRACKER_PATH, JSON.stringify({ cycleCount: nextCycle, completedFiles: [] }, null, 2), 'utf8');
  appendLog(LOG_PATH, `Cycle ${scan.cycleCount} finished. State reset for Cycle ${nextCycle}.`);
}

async function main() {
  appendLog(LOG_PATH, 'Java Hygiene Sentinel started (3-Agent Omega + Tirion + Ollama Crew).');
  while (isRunning) {
    await runSingleCycle();
    if (isRunning) {
      appendLog(LOG_PATH, 'Waiting 10 minutes before next scheduled hygiene cycle...');
      await sleep(CYCLE_INTERVAL_MS);
    }
  }
}

main().catch((err) => {
  appendLog(LOG_PATH, `Fatal error: ${err.message}`);
  process.exit(1);
});
