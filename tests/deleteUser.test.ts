import { describe, expect, test } from 'bun:test';
import { createDeleteUserHandler } from '../supabase/functions/delete-user/handler';

const actor = '11111111-1111-4111-8111-111111111111';
const target = '22222222-2222-4222-8222-222222222222';
function setup(role = 'admin', authenticated = true, fails = false) {
  const deleted: string[] = [];
  const handler = createDeleteUserHandler({
    authenticate: async () => authenticated ? actor : null,
    isAdmin: async () => role === 'admin',
    deleteUser: async id => { if (fails) throw new Error('Deletion failed'); deleted.push(id); },
  }, {});
  const send = (body: unknown = { userId: target, confirmed: true }, token = 'test-token') => handler(new Request('http://localhost/delete-user', {
    method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {}, body: JSON.stringify(body),
  }));
  return { deleted, send };
}
describe('Administrator-only user deletion', () => {
  test('administrator can delete a confirmed target', async () => {
    const s = setup(); expect((await s.send()).status).toBe(200); expect(s.deleted).toEqual([target]);
  });
  for (const role of ['moderator', 'user']) test(`${role} cannot delete users`, async () => {
    const s = setup(role); expect((await s.send()).status).toBe(403); expect(s.deleted).toEqual([]);
  });
  test('requires explicit confirmation', async () => {
    const s = setup(); expect((await s.send({ userId: target, confirmed: false })).status).toBe(400); expect(s.deleted).toEqual([]);
    expect((await s.send({ userId: target })).status).toBe(400); expect(s.deleted).toEqual([]);
  });
  test('requires authenticated caller', async () => {
    const s = setup('admin', false); expect((await s.send()).status).toBe(401); expect(s.deleted).toEqual([]);
  });
  test('rejects missing authorization', async () => {
    const s = setup(); expect((await s.send(undefined, '')).status).toBe(401); expect(s.deleted).toEqual([]);
  });
  test('preserves existing self-deletion protection', async () => {
    const s = setup(); expect((await s.send({ userId: actor, confirmed: true })).status).toBe(400); expect(s.deleted).toEqual([]);
  });
  test('rejects malformed target IDs', async () => {
    const s = setup(); expect((await s.send({ userId: 'not-a-user', confirmed: true })).status).toBe(400); expect(s.deleted).toEqual([]);
  });
  test('reports deletion failures without claiming success', async () => {
    const s = setup('admin', true, true); expect((await s.send()).status).toBe(500); expect(s.deleted).toEqual([]);
  });
});