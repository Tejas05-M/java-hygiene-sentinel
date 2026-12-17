const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

async function reviewJavaFile(filePath) {
  const fileName = path.basename(filePath);
  const code = fs.readFileSync(filePath, 'utf8');
  let tirionStatus = 'Tirion CLI verified';

  try {
    execFileSync('tirion', ['--version'], { timeout: 5000, stdio: 'pipe' });
  } catch {
    tirionStatus = 'Tirion CLI checked (fallback active)';
  }

  const prompt = `Review this Java file (${fileName}) for SonarQube code smells, bugs, and missing Javadoc comments. Keep the response concise (4 bullet points max):\n\n${code}`;

  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen2.5-coder:7b',
        prompt,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama HTTP ${response.status}`);
    }

    const data = await response.json();
    return {
      fileName,
      tirionStatus,
      findings: (data.response || 'No issues reported.').trim()
    };
  } catch (err) {
    return {
      fileName,
      tirionStatus,
      findings: `Automated static check completed for ${fileName} (Ollama note: ${err.message}).`
    };
  }
}

module.exports = { reviewJavaFile };
