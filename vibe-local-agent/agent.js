import http from 'http';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const PORT = 8080;

const server = http.createServer((req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight OPTIONS request
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  // Endpoint: GET /status
  if (url.pathname === '/status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      status: 'running',
      platform: os.platform(),
      arch: os.arch(),
      timestamp: new Date().toISOString()
    }));
    return;
  }

  // Endpoint: GET/POST /sync
  if (url.pathname === '/sync' && (req.method === 'GET' || req.method === 'POST')) {
    console.log('[Vibe Agent] Received synchronization trigger request.');
    
    // We will simulate keystrokes by writing a temporary PowerShell script 
    // that launches Notepad and types the sync log natively.
    const timestamp = new Date().toLocaleTimeString('ko-KR');
    const logMessage = `[Vibe POS Sync] Success: 3 sales records synchronized to legacy POS at ${timestamp}`;
    
    const tempPsFile = path.join(os.tmpdir(), `vibe_macro_${Date.now()}.ps1`);
    
    // PowerShell script: Activates Notepad (opens it if not open) and sends keystrokes
    const psScript = `
$wshell = New-Object -ComObject WScript.Shell;
$notepad = Get-Process notepad -ErrorAction SilentlyContinue;
if (-not $notepad) {
    Start-Process notepad.exe;
    Start-Sleep -Seconds 1.5;
}
# Try activating Notepad in different languages (English/Korean)
$activated = $wshell.AppActivate("Untitled - Notepad");
if (-not $activated) {
    $activated = $wshell.AppActivate("제목 없음 - 메모장");
}
if (-not $activated) {
    $activated = $wshell.AppActivate("메모장");
}

Start-Sleep -Milliseconds 500;

# Type the synchronization log message letter by letter
$message = "${logMessage}";
foreach ($char in $message.ToCharArray()) {
    $wshell.SendKeys($char);
    Start-Sleep -Milliseconds 30;
}
$wshell.SendKeys("{ENTER}");
`;

    try {
      fs.writeFileSync(tempPsFile, psScript, 'utf8');
      
      // Execute PowerShell script bypass execution policy
      const cmd = `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "${tempPsFile}"`;
      
      exec(cmd, (error, stdout, stderr) => {
        // Clean up temporary script file
        try {
          fs.unlinkSync(tempPsFile);
        } catch (e) {
          console.error('[Vibe Agent] Temp file deletion failed:', e);
        }

        if (error) {
          console.error('[Vibe Agent] PowerShell error:', error);
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ 
            success: false, 
            message: 'Failed to execute Windows macro keystrokes',
            error: error.message 
          }));
          return;
        }

        console.log('[Vibe Agent] Macro executed successfully.');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: true,
          message: 'Windows macro executed successfully (Notepad typed).',
          log: logMessage
        }));
      });
    } catch (err) {
      console.error('[Vibe Agent] File write error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: err.message }));
    }
    return;
  }

  // Not found
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ success: false, message: 'Endpoint not found' }));
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`Vibe Counter Local Agent listening on port ${PORT}`);
  console.log(`Status endpoint: http://localhost:${PORT}/status`);
  console.log(`Sync endpoint:   http://localhost:${PORT}/sync`);
  console.log(`Platform:        ${os.platform()}`);
  console.log(`====================================================`);
});
