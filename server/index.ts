import 'dotenv/config';
import express from 'express';
import { sessionMiddleware } from './middleware/session';
import authRouter from './routes/auth';

const app = express();
app.use(express.json());
app.use(sessionMiddleware);
app.use('/auth', authRouter);

app.get('/health', (_req, res) => res.json({ ok: true }));

if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`Server on :${PORT}`));
}

export default app;
