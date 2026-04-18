import 'dotenv/config';
import express from 'express';
import { sessionMiddleware } from './middleware/session';

const app = express();
app.use(express.json());
app.use(sessionMiddleware);

// Routes mounted in later tasks
app.get('/health', (_req, res) => res.json({ ok: true }));

if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`Server on :${PORT}`));
}

export default app;
