import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

const PORT = Number(process.env.PORT) || 4000;

await connectDB();
const app = createApp();
app.listen(PORT, () => {
  console.log(`🍽️  CodeSquad Restaurant API on http://localhost:${PORT}`);
  console.log(`   health check: http://localhost:${PORT}/api/health`);
});
