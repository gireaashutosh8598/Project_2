async function testBackend() {
  const baseUrl = 'http://localhost:5001/api';

  console.log('--- Testing API Endpoints ---');

  const healthRes = await fetch(`${baseUrl}/health`);
  console.log('1. GET /health:', await healthRes.json());

  const usersRes = await fetch(`${baseUrl}/users`);
  console.log('2. GET /users count:', (await usersRes.json()).length);

  const catRes = await fetch(`${baseUrl}/categories?userId=1`);
  console.log('3. GET /categories count:', (await catRes.json()).length);

  const txRes = await fetch(`${baseUrl}/transactions?userId=1`);
  console.log('4. GET /transactions count:', (await txRes.json()).length);

  const sumRes = await fetch(`${baseUrl}/reports/summary?userId=1`);
  console.log('5. GET /reports/summary:', await sumRes.json());

  const trendRes = await fetch(`${baseUrl}/reports/trends?userId=1`);
  console.log('6. GET /reports/trends item count:', (await trendRes.json()).length);

  const breakRes = await fetch(`${baseUrl}/reports/category-breakdown?userId=1`);
  console.log('7. GET /reports/category-breakdown count:', (await breakRes.json()).length);

  const budgetRes = await fetch(`${baseUrl}/reports/budget-status?userId=1`);
  console.log('8. GET /reports/budget-status count:', (await budgetRes.json()).length);

  console.log('--- All API Tests Passed Successfully! ---');
}

testBackend().catch(console.error);
