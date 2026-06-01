import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        {
          name: 'mock-api',
          configureServer(server) {
            let pendingDeductions = [];
            server.middlewares.use((req, res, next) => {
              const url = req.url ? req.url.split('?')[0] : '';
              if (url === '/api/v1/ledger/deduct' && req.method === 'POST') {
                let body = '';
                req.on('data', chunk => { body += chunk; });
                req.on('end', () => {
                  try {
                    const data = JSON.parse(body);
                    const amount = parseInt(data.amount || '0');
                    const phone = data.phone || '';
                    
                    pendingDeductions.push({ phone, amount, timestamp: Date.now() });
                    console.log(`[Vite Mock Server] Queued deduction of ${amount} for phone ${phone}`);
                    
                    res.writeHead(200, { 
                      'Content-Type': 'application/json',
                      'Access-Control-Allow-Origin': '*'
                    });
                    res.end(JSON.stringify({
                      success: true,
                      remainingBalance: 350000 - amount,
                      message: "Deduction request received by dev server"
                    }));
                  } catch (e) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, message: "Invalid JSON" }));
                  }
                });
              } else if (url === '/api/v1/ledger/pending-deductions' && req.method === 'GET') {
                res.writeHead(200, { 
                  'Content-Type': 'application/json',
                  'Access-Control-Allow-Origin': '*'
                });
                res.end(JSON.stringify(pendingDeductions));
                pendingDeductions = []; // Clear queue
              } else {
                next();
              }
            });
          }
        }
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
