const { spawn } = require('child_process');
const net = require('net');
const path = require('path');
const root = path.resolve(__dirname, '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const vite = spawn(npm, ['run', 'dev', '--', '--host', '127.0.0.1'], { cwd: root, stdio: 'inherit' });

function waitForPort(host, port, timeoutMs = 30000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const socket = net.connect(port, host);
      socket.once('connect', () => { socket.end(); resolve(); });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - started > timeoutMs) reject(new Error('Vite server timed out'));
        else setTimeout(check, 300);
      });
    };
    check();
  });
}

waitForPort('127.0.0.1', 5173).then(() => {
  const electron = spawn(npm, ['exec', '--', 'electron', '.'], {
    cwd: root, stdio: 'inherit', env: { ...process.env, P2P_HUB_DEV_URL: 'http://127.0.0.1:5173' }
  });
  electron.on('exit', () => { vite.kill(); });
}).catch(err => { console.error(err.message); vite.kill(); process.exit(1); });
vite.on('exit', code => { if (code) process.exit(code); });
