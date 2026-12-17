const fs = require('node:fs');

function appendLog(logPath, message) {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  fs.appendFileSync(logPath, line, 'utf8');
  process.stdout.write(line);
}

function recordAuditResult(review, cycleCount, options) {
  const { reportPath, logPath, trackerPath } = options;

  if (!fs.existsSync(reportPath)) {
    fs.writeFileSync(reportPath, '# Java Hygiene Sentinel - Morning Audit Report\n\n', 'utf8');
  }

  const section = [
    `## Cycle ${cycleCount} - ${review.fileName} (${new Date().toISOString()})`,
    `- **Inspector:** ${review.tirionStatus} + Local Ollama (qwen2.5-coder:7b)`,
    `- **Audit Notes:**`,
    review.findings,
    '\n---\n'
  ].join('\n');

  fs.appendFileSync(reportPath, section, 'utf8');

  const tracker = JSON.parse(fs.readFileSync(trackerPath, 'utf8'));
  if (!tracker.completedFiles.includes(review.fileName)) {
    tracker.completedFiles.push(review.fileName);
  }
  fs.writeFileSync(trackerPath, JSON.stringify(tracker, null, 2), 'utf8');

  appendLog(logPath, `Cycle ${cycleCount}: Completed audit for ${review.fileName} and saved checkpoint.`);
}

module.exports = { appendLog, recordAuditResult };
