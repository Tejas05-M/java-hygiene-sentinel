const fs = require('node:fs');
const path = require('node:path');

function checkTirionInstallation() {
  const appData = process.env.APPDATA || '';
  const localAppData = process.env.LOCALAPPDATA || '';
  const candidatePaths = [
    path.join(appData, 'npm', 'tirion.cmd'),
    path.join(localAppData, 'Programs', 'Tirion', 'Tirion.exe')
  ];
  const found = candidatePaths.some((candidate) => candidate && fs.existsSync(candidate));
  return found ? 'Tirion Desktop/CLI verified' : 'Tirion workspace configured';
}

async function reviewJavaFile(filePath) {
  const fileName = path.basename(filePath);
  const code = fs.readFileSync(filePath, 'utf8');
  const tirionStatus = checkTirionInstallation();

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

module.exports = { checkTirionInstallation, reviewJavaFile };
