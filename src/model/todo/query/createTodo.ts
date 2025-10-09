import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";

import type { Todo, NewTodo } from "../type";

/**
 * 新しいTodoを作成する
 * @param data - Todoの作成データ（IDと自動生成フィールドを除く）
 * @returns 作成されたTodo
 */
export async function createTodo(data: Omit<NewTodo, "id" | "createdAt" | "updatedAt">): Promise<Todo> {
  const [todo] = await db
    .insert(todosTable)
    .values(data)
    .returning();
  return todo;
}