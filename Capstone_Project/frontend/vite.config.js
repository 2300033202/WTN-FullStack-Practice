import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function readGatewayPort() {
  if (process.env.GATEWAY_PORT) return process.env.GATEWAY_PORT;
  try {
    const envText = fs.readFileSync(path.resolve(__dirname, '../.env'), 'utf-8');
    const match = envText.match(/^GATEWAY_PORT=(\d+)/m);
    if (match) return match[1];
  } catch {
    // Use default port 8080 when .env is absent
  }
  return '8080';
}

const gatewayTarget = `http://localhost:${readGatewayPort()}`;

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: gatewayTarget,
        changeOrigin: true,
      },
      '/uploads': {
        target: gatewayTarget,
        changeOrigin: true,
      },
    },
  },
});
