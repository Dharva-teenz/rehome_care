import { createApp } from './app.js';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';

const startServer = async () => {
  await connectDB();
  const app = createApp();

  app.listen(config.port, () => {
    console.log(`===============================================`);
    console.log(`🐾 ReHome Care Backend Server running on port ${config.port}`);
    console.log(`   Health: http://localhost:${config.port}/health`);
    console.log(`   API:    http://localhost:${config.port}/api`);
    console.log(`===============================================`);
  });
};

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
