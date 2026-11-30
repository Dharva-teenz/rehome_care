import { describe, it, expect } from 'vitest';
import { createApp } from '../app.js';
import type { Server } from 'http';

describe('ReHome Care API Server', () => {
  const app = createApp();
  let server: Server;
  let port: number;

  it('boots express app and responds to /health and /api', async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        if (address && typeof address === 'object') {
          port = address.port;
        }
        resolve();
      });
    });

    try {
      // 1. Test /health
      const healthRes = await fetch(`http://localhost:${port}/health`);
      expect(healthRes.status).toBe(200);
      const healthData = (await healthRes.json()) as any;
      expect(healthData.status).toBe('ok');
      expect(healthData.service).toBe('ReHome Care API');

      // 2. Test /api
      const apiRes = await fetch(`http://localhost:${port}/api`);
      expect(apiRes.status).toBe(200);
      const apiData = (await apiRes.json()) as any;
      expect(apiData.name).toBe('ReHome Care API');
      expect(apiData.endpoints).toBeDefined();

      // 3. Test 404 handler
      const notFoundRes = await fetch(`http://localhost:${port}/unknown-route`);
      expect(notFoundRes.status).toBe(404);
    } finally {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });
});
