# Java Hygiene Sentinel

An autonomous multi-agent Java code hygiene and quality-gate crew built with **Tirion**, **SonarQube Cloud**, **Omega**, and **Ollama (`qwen2.5-coder:7b`)** for the WeMakeDevs Night Shift Hackathon.

## 3-Agent Architecture
1. **ScannerAgent (`agents/scannerAgent.js`):** Scans `watched_code/` for `.java` files, reads `progress_tracker.json` to skip already-audited files, and hands unprocessed files to ReviewerAgent.
2. **ReviewerAgent (`agents/reviewerAgent.js`):** Verifies code quality using **Tirion CLI** and local **Ollama (`qwen2.5-coder:7b`)** to detect SonarQube code smells, bugs, and missing Javadoc comments.
3. **ReporterAgent (`agents/reporterAgent.js`):** Appends structured findings to `morning_report.md`, writes timestamped entries to `night_audit.log`, and checkpoints completed files in `progress_tracker.json` for crash recovery.

## Quick Start
```bash
node run_sentinel.js
```
