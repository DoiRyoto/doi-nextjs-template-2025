import { z } from "zod";

import { type todosTable } from "@/common/lib/db/schema";

/**
 * Todoアイテムの型定義
 */
export type Todo = typeof todosTable.$inferSelect;

/**
 * 新規Todoアイテムの型定義（IDや自動生成フィールドを除く）
 */
export type NewTodo = typeof todosTable.$inferInsert;

/**
 * APIレスポンス検証用のTodoスキーマ
 */
export const todoSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string(),
  completed: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

/**
 * APIレスポンス検証用のTodo配列スキーマ
 */
export const todosSchema = z.array(todoSchema);
