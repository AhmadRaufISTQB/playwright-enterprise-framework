import { test, expect } from '@fixtures';
import { ErrorSchema, LoginSchema } from '@api/schemas';
import { env } from '@config/env';
import { allure, labels } from '@core/reporting';
import { aUser } from '@data/builders';

test.describe('Auth API', () => {
  test.beforeEach(async () => {
    await labels({ epic: 'API', feature: 'Authentication' });
  });

  test(
    'registers a new account and signs in with it',
    { tag: ['@smoke', '@regression'] },
    async ({ api }) => {
      await allure.story('Register and sign in');
      await allure.severity('blocker');
      const user = aUser().build();

      const registered = await api.register(user);
      expect(registered.status).toBe(201);
      expect(registered.body.user).toEqual({ email: user.email, name: user.name });

      const login = await api.login(user.email, user.password);
      expect(login.status).toBe(200);
      expect(login.body).toMatchSchema(LoginSchema);
      expect(login).toRespondWithin(1_000);
    },
  );

  test('rejects a wrong password and a locked account', { tag: '@regression' }, async ({ api }) => {
    const wrong = await api.login(env.users.standard.email, 'not-the-password');
    expect(wrong.status).toBe(401);
    expect(wrong.body).toMatchSchema(ErrorSchema);
    expect(wrong.body).toEqual({ error: 'Email or password is incorrect' });
    expect(api.authToken).toBeUndefined();

    const locked = await api.login(env.users.locked.email, env.users.locked.password);
    expect(locked.status).toBe(403);
    expect(locked.body).toEqual({ error: 'This account is locked' });
  });

  const invalid = [
    { name: 'an invalid email', user: () => aUser().withEmail('not-an-email').build(), field: 'email' },
    { name: 'a short password', user: () => aUser().withPassword('short').build(), field: 'password' },
    { name: 'a blank name', user: () => aUser().withName('   ').build(), field: 'name' },
  ];

  for (const c of invalid) {
    test(`rejects registration with ${c.name}`, { tag: '@regression' }, async ({ api }) => {
      const res = await api.register(c.user());
      expect(res.status).toBe(400);
      expect(res.body).toMatchSchema(ErrorSchema);
      expect(res.body).toMatchObject({
        error: 'Validation failed',
        details: { [c.field]: expect.any(String) },
      });
    });
  }

  test('rejects registering the same email twice', { tag: '@regression' }, async ({ api, user }) => {
    const again = await api.register({ ...user, name: 'Someone Else' });
    expect(again.status).toBe(409);
    expect(again.body).toEqual({ error: 'Email already registered' });
  });
});
