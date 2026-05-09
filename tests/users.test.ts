// tests/users.test.ts
// Simple API test script using native fetch (Node 18+)
// Run with: npm run test

const BASE_URL = 'http://localhost:4000';

interface TestResult {
  name: string;
  passed: boolean;
  status?: number;
  body?: unknown;
  error?: string;
}

const results: TestResult[] = [];
let createdUserId: number | null = null;

async function request(
  method: string,
  path: string,
  body?: object
): Promise<{ status: number; body: unknown }> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

async function runTests(): Promise<void> {
  console.log('\n🧪 Running API Tests...\n');

  // ── Test 1: Create a User ──────────────────────────────────────────────────
  try {
    const { status, body } = await request('POST', '/users', {
      title: 'Mr',
      firstName: 'Jane',
      lastName: 'Smith',
      email: `jane${Date.now()}@example.com`,
      password: 'secret123',
      confirmPassword: 'secret123',
      role: 'User',
    });
    const passed = status === 200;
    results.push({ name: 'POST /users - Create User', passed, status, body });
    if (passed) console.log('✅ POST /users - Create User');
    else console.log('❌ POST /users - Create User', body);
  } catch (e: unknown) {
    results.push({ name: 'POST /users - Create User', passed: false, error: String(e) });
    console.log('❌ POST /users - Create User (exception):', e);
  }

  // ── Test 2: Get All Users ──────────────────────────────────────────────────
  try {
    const { status, body } = await request('GET', '/users');
    const passed = status === 200 && Array.isArray(body);
    results.push({ name: 'GET /users - Get All Users', passed, status, body });
    if (passed) {
      const users = body as Array<{ id: number }>;
      if (users.length > 0) createdUserId = users[users.length - 1].id;
      console.log(`✅ GET /users - Get All Users (${users.length} user(s))`);
    } else {
      console.log('❌ GET /users - Get All Users', body);
    }
  } catch (e: unknown) {
    results.push({ name: 'GET /users - Get All Users', passed: false, error: String(e) });
    console.log('❌ GET /users - Get All Users (exception):', e);
  }

  // ── Test 3: Get User By ID ─────────────────────────────────────────────────
  if (createdUserId) {
    try {
      const { status, body } = await request('GET', `/users/${createdUserId}`);
      const passed = status === 200;
      results.push({ name: `GET /users/${createdUserId} - Get By ID`, passed, status, body });
      if (passed) console.log(`✅ GET /users/${createdUserId} - Get By ID`);
      else console.log(`❌ GET /users/${createdUserId} - Get By ID`, body);
    } catch (e: unknown) {
      results.push({ name: 'GET /users/:id - Get By ID', passed: false, error: String(e) });
    }
  }

  // ── Test 4: Get Non-existent User (404) ────────────────────────────────────
  try {
    const { status, body } = await request('GET', '/users/999999');
    const passed = status === 404;
    results.push({ name: 'GET /users/999999 - 404 Not Found', passed, status, body });
    if (passed) console.log('✅ GET /users/999999 - 404 Not Found');
    else console.log('❌ GET /users/999999 - Expected 404', body);
  } catch (e: unknown) {
    results.push({ name: 'GET /users/999999 - 404', passed: false, error: String(e) });
  }

  // ── Test 5: Update User ────────────────────────────────────────────────────
  if (createdUserId) {
    try {
      const { status, body } = await request('PUT', `/users/${createdUserId}`, {
        firstName: 'Janet',
        password: 'newsecret456',
        confirmPassword: 'newsecret456',
      });
      const passed = status === 200;
      results.push({ name: `PUT /users/${createdUserId} - Update User`, passed, status, body });
      if (passed) console.log(`✅ PUT /users/${createdUserId} - Update User`);
      else console.log(`❌ PUT /users/${createdUserId} - Update User`, body);
    } catch (e: unknown) {
      results.push({ name: 'PUT /users/:id - Update User', passed: false, error: String(e) });
    }
  }

  // ── Test 6: Validation Error (missing fields) ──────────────────────────────
  try {
    const { status, body } = await request('POST', '/users', {
      firstName: 'Bob',
      // Missing email, password, etc.
    });
    const passed = status === 400;
    results.push({ name: 'POST /users - Validation Error (400)', passed, status, body });
    if (passed) console.log('✅ POST /users - Validation Error (400)');
    else console.log('❌ POST /users - Expected 400', body);
  } catch (e: unknown) {
    results.push({ name: 'POST /users - Validation Error', passed: false, error: String(e) });
  }

  // ── Test 7: Delete User ────────────────────────────────────────────────────
  if (createdUserId) {
    try {
      const { status, body } = await request('DELETE', `/users/${createdUserId}`);
      const passed = status === 200;
      results.push({ name: `DELETE /users/${createdUserId} - Delete User`, passed, status, body });
      if (passed) console.log(`✅ DELETE /users/${createdUserId} - Delete User`);
      else console.log(`❌ DELETE /users/${createdUserId} - Delete User`, body);
    } catch (e: unknown) {
      results.push({ name: 'DELETE /users/:id - Delete User', passed: false, error: String(e) });
    }
  }

  // ── Summary ────────────────────────────────────────────────────────────────
  const passed = results.filter((r) => r.passed).length;
  const total = results.length;
  console.log(`\n📊 Results: ${passed}/${total} tests passed`);
  if (passed === total) {
    console.log('🎉 All tests passed!\n');
  } else {
    console.log('⚠️  Some tests failed. Check the output above.\n');
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
