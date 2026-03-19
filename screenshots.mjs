import { chromium } from 'playwright';

const BASE = 'http://localhost:1420';
const OUT = './screenshots';

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // 1. LOGIN PAGE
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/01-login.png`, fullPage: true });
  console.log('✅ 01-login.png');

  // 2. REGISTER PAGE
  await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/02-register.png`, fullPage: true });
  console.log('✅ 02-register.png');

  // 3. Register a user to access dashboard
  await page.fill('input[type="text"]', 'Adam');
  await page.fill('input[type="email"]', 'adam@test.com');
  const pwFields = await page.locator('input[type="password"]').all();
  await pwFields[0].fill('123456');
  await pwFields[1].fill('123456');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${OUT}/03-today-empty.png`, fullPage: true });
  console.log('✅ 03-today-empty.png');

  // 4. Add some demo data via JS console
  await page.evaluate(async () => {
    const { db } = await import('/src/db/database.ts');

    // Tasks
    const tasks = [
      { title: 'Review visa documents', category: 'personal', priority: 'urgent', status: 'todo', assignedTo: [1], createdBy: 1, isRecurring: false, createdAt: new Date() },
      { title: 'Call bank about mortgage', category: 'finance', priority: 'high', status: 'todo', assignedTo: [1], createdBy: 1, isRecurring: false, createdAt: new Date() },
      { title: 'Grocery shopping', category: 'home', priority: 'medium', status: 'todo', assignedTo: [1], createdBy: 1, isRecurring: false, createdAt: new Date() },
      { title: 'Schedule dentist appointment', category: 'health', priority: 'low', status: 'todo', assignedTo: [1], createdBy: 1, isRecurring: false, createdAt: new Date() },
      { title: 'Pay electricity bill', category: 'home', priority: 'medium', status: 'done', assignedTo: [1], createdBy: 1, isRecurring: false, createdAt: new Date(), completedAt: new Date() },
    ];
    await db.tasks.bulkAdd(tasks);

    // Habits
    const habits = [
      { name: 'Gym', type: 'daily', trackingType: 'boolean', frequency: 1, category: 'health', icon: '💪', isShared: false, createdBy: 1, createdAt: new Date() },
      { name: 'Read', type: 'daily', trackingType: 'boolean', frequency: 1, category: 'personal', icon: '📖', isShared: false, createdBy: 1, createdAt: new Date() },
      { name: 'Meditate', type: 'daily', trackingType: 'boolean', frequency: 1, category: 'health', icon: '🧘', isShared: false, createdBy: 1, createdAt: new Date() },
      { name: 'Water', type: 'daily', trackingType: 'boolean', frequency: 1, category: 'health', icon: '💧', isShared: false, createdBy: 1, createdAt: new Date() },
      { name: 'Journal', type: 'daily', trackingType: 'boolean', frequency: 1, category: 'personal', icon: '📝', isShared: false, createdBy: 1, createdAt: new Date() },
    ];
    await db.habits.bulkAdd(habits);

    // Habit logs (some completed today)
    await db.habitLogs.bulkAdd([
      { habitId: 1, userId: 1, completedAt: new Date() },
      { habitId: 4, userId: 1, completedAt: new Date() },
    ]);

    // Goals
    await db.goals.bulkAdd([
      { title: 'Move to LA', category: 'home', targetValue: 100, currentValue: 80, unit: '%', isShared: true, status: 'active', createdBy: 1, createdAt: new Date() },
      { title: 'Emergency Fund $10K', category: 'financial', targetValue: 10000, currentValue: 6000, unit: 'dollars', isShared: true, status: 'active', createdBy: 1, createdAt: new Date() },
      { title: 'Learn to drive in US', category: 'personal_growth', targetValue: 100, currentValue: 30, unit: '%', isShared: false, status: 'active', createdBy: 1, createdAt: new Date() },
    ]);

    // Income
    await db.incomes.bulkAdd([
      { amount: 3200, source: 'freelance', date: new Date(), userId: 1, createdAt: new Date() },
      { amount: 1000, source: 'business', date: new Date(), userId: 1, note: 'Side project', createdAt: new Date() },
    ]);

    // Expenses
    await db.expenses.bulkAdd([
      { amount: 1800, category: 'rent', date: new Date(), userId: 1, note: 'Monthly rent', createdAt: new Date() },
      { amount: 350, category: 'groceries', date: new Date(), userId: 1, createdAt: new Date() },
      { amount: 120, category: 'dining', date: new Date(), userId: 1, note: 'Date night', createdAt: new Date() },
      { amount: 85, category: 'transport', date: new Date(), userId: 1, createdAt: new Date() },
      { amount: 45, category: 'subscriptions', date: new Date(), userId: 1, createdAt: new Date() },
    ]);
  });

  await page.waitForTimeout(1000);

  // 5. Today Dashboard with data
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/04-today-dashboard.png`, fullPage: true });
  console.log('✅ 04-today-dashboard.png');

  // 6. Tasks
  await page.goto(`${BASE}/tasks`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/05-tasks.png`, fullPage: true });
  console.log('✅ 05-tasks.png');

  // 7. Habits
  await page.goto(`${BASE}/habits`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/06-habits.png`, fullPage: true });
  console.log('✅ 06-habits.png');

  // 8. Finance
  await page.goto(`${BASE}/finance`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/07-finance.png`, fullPage: true });
  console.log('✅ 07-finance.png');

  // 9. Goals
  await page.goto(`${BASE}/goals`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/08-goals.png`, fullPage: true });
  console.log('✅ 08-goals.png');

  // 10. Achievements
  await page.goto(`${BASE}/achievements`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/09-achievements.png`, fullPage: true });
  console.log('✅ 09-achievements.png');

  // 11. Profile
  await page.goto(`${BASE}/profile`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/10-profile.png`, fullPage: true });
  console.log('✅ 10-profile.png');

  await browser.close();
  console.log('\n🎉 All screenshots saved to ./screenshots/');
}

main().catch(console.error);
