"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const app_js_1 = require("../app.js");
(0, vitest_1.describe)('ReHome Care API Server', () => {
    const app = (0, app_js_1.createApp)();
    let server;
    let port;
    (0, vitest_1.it)('boots express app and responds to /health and /api', async () => {
        await new Promise((resolve) => {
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
            (0, vitest_1.expect)(healthRes.status).toBe(200);
            const healthData = await healthRes.json();
            (0, vitest_1.expect)(healthData.status).toBe('ok');
            (0, vitest_1.expect)(healthData.service).toBe('ReHome Care API');
            // 2. Test /api
            const apiRes = await fetch(`http://localhost:${port}/api`);
            (0, vitest_1.expect)(apiRes.status).toBe(200);
            const apiData = await apiRes.json();
            (0, vitest_1.expect)(apiData.name).toBe('ReHome Care API');
            (0, vitest_1.expect)(apiData.endpoints).toBeDefined();
            // 3. Test 404 handler
            const notFoundRes = await fetch(`http://localhost:${port}/unknown-route`);
            (0, vitest_1.expect)(notFoundRes.status).toBe(404);
        }
        finally {
            await new Promise((resolve) => {
                server.close(() => resolve());
            });
        }
    });
});
