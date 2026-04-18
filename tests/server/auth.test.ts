import request from 'supertest';
import app from '../../server/index';

describe('GET /auth/status', () => {
  it('returns authenticated: false when no session', async () => {
    const res = await request(app).get('/auth/status');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ authenticated: false });
  });
});
