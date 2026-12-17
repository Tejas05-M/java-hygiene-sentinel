const fs = require('node:fs');
const path = require('node:path');

let omegaMemory = null;
try {
  omegaMemory = require('@future-agi/omega-memory');
} catch {
  omegaMemory = null;
}

function loadTracker(trackerPath) {
  if (!fs.existsSync(trackerPath)) {
    const initial = { cycleCount: 1, completedFiles: [] };
    fs.writeFileSync(trackerPath, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(trackerPath, 'utf8'));
}

function scanWatchedFiles(watchedDir, trackerPath) {
  const tracker = loadTracker(trackerPath);
  const allFiles = fs.readdirSync(watchedDir).filter((file) => file.endsWith('.java'));
  const pendingFiles = allFiles.filter((file) => !tracker.completedFiles.includes(file));
  return {
    cycleCount: tracker.cycleCount,
    omegaMemoryActive: Boolean(omegaMemory),
    pendingFiles: pendingFiles.map((file) => path.join(watchedDir, file))
  };
}

module.exports = { loadTracker, scanWatchedFiles };