import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import { todosTable } from '../schema';

/**
 * Todoのシードデータ定義
 * 開発環境のDB初期化用データ
 */
const todoSeedTemplates = [
  { title: 'Learn Next.js App Router', completed: true },
  { title: 'Build a Todo application', completed: false },
  { title: 'Set up Drizzle ORM', completed: true },
  { title: 'Deploy to production', completed: false },
  { title: 'Write unit tests', completed: false },
  { title: 'Create API documentation', completed: false },
  { title: 'Review code quality', completed: true },
  { title: 'Design database schema', completed: true },
  { title: 'Implement authentication', completed: false },
  { title: 'Set up CI/CD pipeline', completed: false },
];

/**
 * Todoのシードデータを生成する関数
 * @param userIds - 挿入されたユーザーのID配列
 * @returns Todoのシードデータ配列
 */
export function generateTodoSeedData(userIds: string[]) {
  if (userIds.length === 0) {
    throw new Error('User IDs are required to generate todo seed data');
  }

  return todoSeedTemplates.map((template, index) => ({
    userId: userIds[index % userIds.length],
    title: template.title,
    completed: template.completed,
  }));
}

/**
 * Todoテーブルにシードデータを挿入
 * @param db - Drizzle データベースインスタンス
 * @param userIds - 挿入されたユーザーのID配列
 * @returns 挿入されたTodoの配列
 */
export async function seedTodos(db: PostgresJsDatabase, userIds: string[]) {
  // eslint-disable-next-line no-console
  console.log('  📝 Seeding todos...');

  const todoSeedData = generateTodoSeedData(userIds);

  const insertedTodos = await db
    .insert(todosTable)
    .values(todoSeedData)
    .returning();

  // eslint-disable-next-line no-console
  console.log(`  ✅ Inserted ${insertedTodos.length} todos`);

  return insertedTodos;
}
