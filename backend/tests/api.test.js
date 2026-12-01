const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

// Set test environment
process.env.NODE_ENV = 'test';
process.env.PORT = '5055';
process.env.DB_PATH = ':memory:';

const app = require('../src/app');
const { initDb } = require('../src/db/database');
const config = require('../src/config');

let server;
let baseUrl;

before(async () => {
  await initDb();
  await new Promise((resolve) => {
    server = app.listen(5055, () => {
      baseUrl = 'http://127.0.0.1:5055';
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('TechKilla Backend API Test Suite', () => {
  test('1. GET /api/v1/health should return 200 and healthy DB status', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.service, 'TechKilla AI Automation Engine');
    assert.ok(data.database.status === 'healthy' || data.database.status === 'connected');
  });

  test('2. POST /api/v1/inquiries should validate and store new client inquiry', async () => {
    const payload = {
      name: 'Aditi Sharma',
      email: 'aditi@innovatecorp.io',
      company: 'InnovateCorp',
      stage: 'Ready to build',
      problem: 'Too much manual work',
      details: 'We want autonomous AI agents to parse invoices and sync them to ERP.',
    };

    const res = await fetch(`${baseUrl}/api/v1/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.inquiryId);
    assert.equal(data.priority, 'HIGH');
  });

  test('3. POST /api/v1/consultation/scope should generate SKILA 5-phase roadmap', async () => {
    const payload = {
      clientName: 'Rahul Verma',
      email: 'rahul@nextgen.com',
      companyName: 'NextGen Retail',
      domain: 'E-commerce',
      problem: 'Systems don\'t communicate',
      stage: 'Improving an existing system',
      details: 'Shopify, inventory ERP and warehouse systems are out of sync.',
    };

    const res = await fetch(`${baseUrl}/api/v1/consultation/scope`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.scope);
    assert.equal(data.scope.skilaRoadmap.length, 5); // S, K, I, L, A
    assert.equal(data.scope.skilaRoadmap[0].step, 'S');
    assert.equal(data.scope.skilaRoadmap[1].step, 'K');
    assert.equal(data.scope.skilaRoadmap[2].step, 'I');
    assert.equal(data.scope.skilaRoadmap[3].step, 'L');
    assert.equal(data.scope.skilaRoadmap[4].step, 'A');
  });

  test('4. POST /api/v1/automation/simulate should run document triage workflow', async () => {
    const payload = {
      workflowType: 'document_triage',
      payload: {
        text: 'URGENT: Database replication failed and production API is crashing!',
      },
    };

    const res = await fetch(`${baseUrl}/api/v1/automation/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.result.priority, 'Urgent');
    assert.equal(data.result.category, 'System Incident');
  });

  test('5. POST /api/v1/admin/login and GET /api/v1/admin/stats', async () => {
    // 5a. Login
    const loginRes = await fetch(`${baseUrl}/api/v1/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@techkilla.com',
        password: 'admin123',
      }),
    });

    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.ok(loginData.token);

    // 5b. Access protected stats with JWT
    const statsRes = await fetch(`${baseUrl}/api/v1/admin/stats`, {
      headers: {
        Authorization: `Bearer ${loginData.token}`,
      },
    });

    assert.equal(statsRes.status, 200);
    const statsData = await statsRes.json();
    assert.equal(statsData.success, true);
    assert.ok(statsData.data.totalInquiries >= 1);

    // 5c. Access protected stats with API Key
    const apiKeyStatsRes = await fetch(`${baseUrl}/api/v1/admin/stats`, {
      headers: {
        'X-Api-Key': config.adminApiKey,
      },
    });
    assert.equal(apiKeyStatsRes.status, 200);
  });

  test('6. POST /api/v1/newsletter/subscribe should store subscriber', async () => {
    const res = await fetch(`${baseUrl}/api/v1/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'developer@techkilla.com' }),
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
  });

  test('7. GET / should serve clean landing page without draft brackets or offline dev prompts', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('TechKilla'));
    assert.equal(html.includes('[Describe'), false);
    assert.equal(html.includes('[Product name'), false);
    assert.equal(html.includes('[Client name]'), false);
    assert.equal(html.includes('[Role, Company]'), false);
    assert.equal(html.includes('YOUR_FORM_ID'), false);
    assert.equal(html.includes('npm start'), false);
  });

  test('8. GET /backend/src/config/index.js should return 403 Forbidden', async () => {
    const res = await fetch(`${baseUrl}/backend/src/config/index.js`);
    assert.equal(res.status, 403);
  });
});
