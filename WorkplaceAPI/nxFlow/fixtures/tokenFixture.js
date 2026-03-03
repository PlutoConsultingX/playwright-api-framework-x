// tokenFixture.js
import { test as base } from '@playwright/test';
import { AuthClient } from '../clients/authClient.js';

const test = base.extend({
  token: async ({ request }, use) => {
    const authClient = new AuthClient(request);
    const token = await authClient.generateToken();
    await use(token);
  }
});

const expect = test.expect;

export { test, expect }; // ✅ named exports, no redeclaration