import request from 'supertest';
import app from '../../server/index';

describe('GET /health', () => {
  it('returns ok: true', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe('GET /auth/status', () => {
  it.todo('returns authenticated: false when no session — route added in Task 4');
});
