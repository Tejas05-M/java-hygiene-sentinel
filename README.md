# Java Hygiene Sentinel

An autonomous multi-agent Java code hygiene and quality-gate crew built with **Tirion**, **SonarQube Cloud**, **Omega**, and **Ollama (`qwen2.5-coder:7b`)** for the WeMakeDevs Night Shift Hackathon.

## How Tirion & Omega Work Together
- **Omega Multi-Agent Orchestration (`omega.config.json`, `@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`):** Coordinates three specialized agents across recurring overnight hygiene cycles with persistent state recovery (`progress_tracker.json`).
- **Tirion + SonarQube Cloud Quality Loop:** Repository built and verified with Tirion connected to SonarQube Cloud (passing the official Quality Gate with zero open bugs or security hotspots), plus runtime Tirion verification inside `ReviewerAgent`.

## 3-Agent Architecture
1. **ScannerAgent (`agents/scannerAgent.js`):** Scans `watched_code/` for `.java` files, reads `progress_tracker.json` to skip already-audited files, and passes pending files to ReviewerAgent.
2. **ReviewerAgent (`agents/reviewerAgent.js`):** Verifies Tirion installation and queries local **Ollama (`qwen2.5-coder:7b`)** to detect SonarQube code smells, edge-case bugs, and missing Javadoc comments.
3. **ReporterAgent (`agents/reporterAgent.js`):** Appends structured audit summaries to `morning_report.md`, logs UTC timestamps to `night_audit.log` (`six_hour_run.log`), and checkpoints completed files in `progress_tracker.json` for crash recovery.

## Quick Start & Crash Recovery
```bash
node run_sentinel.js
```
If interrupted mid-cycle, restarting `node run_sentinel.js` reads `progress_tracker.json`, skips already-completed Java files, and resumes from the exact next file.