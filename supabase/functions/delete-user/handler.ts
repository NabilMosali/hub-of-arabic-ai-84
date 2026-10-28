export interface DeleteUserDependencies {
  authenticate: (token: string) => Promise<string | null>;
  isAdmin: (userId: string) => Promise<boolean>;
  deleteUser: (userId: string) => Promise<void>;
}

export function createDeleteUserHandler(deps: DeleteUserDependencies, cors: Record<string, string>) {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...cors, 'Content-Type': 'application/json' },
  });
  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
    if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
    const header = req.headers.get('Authorization');
    if (!header?.startsWith('Bearer ') || !header.slice(7).trim()) return json({ error: 'Unauthorized' }, 401);
    try {
      const actorId = await deps.authenticate(header.slice(7));
      if (!actorId) return json({ error: 'Unauthorized' }, 401);
      if (!await deps.isAdmin(actorId)) return json({ error: 'Only administrators can delete users' }, 403);
      const body: unknown = await req.json().catch(() => null);
      if (!body || typeof body !== 'object' || !('userId' in body) || typeof body.userId !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.userId) ||
        !('confirmed' in body) || body.confirmed !== true) {
        return json({ error: 'A valid user ID and explicit confirmation are required' }, 400);
      }
      if (body.userId === actorId) return json({ error: 'You cannot delete your own account here' }, 400);
      await deps.deleteUser(body.userId);
      return json({ success: true, userId: body.userId });
    } catch {
      return json({ error: 'User deletion failed. Please try again or check account dependencies.' }, 500);
    }
  };
}