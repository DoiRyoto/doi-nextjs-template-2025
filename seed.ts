import * as dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { seedUsers, seedTodos } from './src/common/lib/db/seed';

dotenv.config();

/**
 * データベースにシードデータを投入するメイン関数
 */
const seedData = async () => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  const client = postgres(databaseUrl);
  const db = drizzle(client);

  // eslint-disable-next-line no-console
  console.log('🌱 Seeding database...');

  try {
    // ユーザーを挿入
    const insertedUsers = await seedUsers(db);
    const userIds = insertedUsers.map((user) => user.id);

    // Todoを挿入（ユーザーIDが必要）
    await seedTodos(db, userIds);

    // eslint-disable-next-line no-console
    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await client.end();
  }
};

seedData();