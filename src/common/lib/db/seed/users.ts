import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import { usersTable } from '../schema';

/**
 * ユーザーのシードデータ
 */
export const userSeedData = [
  {
    name: 'John Doe',
    email: 'john@example.com',
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
  },
  {
    name: 'Bob Johnson',
    email: 'bob@example.com',
  },
];

/**
 * ユーザーテーブルにシードデータを挿入
 * @param db - Drizzle データベースインスタンス
 * @returns 挿入されたユーザーの配列
 */
export async function seedUsers(db: PostgresJsDatabase) {
  // eslint-disable-next-line no-console
  console.log('  👤 Seeding users...');

  const insertedUsers = await db
    .insert(usersTable)
    .values(userSeedData)
    .returning();

  // eslint-disable-next-line no-console
  console.log(`  ✅ Inserted ${insertedUsers.length} users`);

  return insertedUsers;
}
