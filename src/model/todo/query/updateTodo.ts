import { eq } from "drizzle-orm";

import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";

import type { Todo } from "../type";

/**
 * Todoを更新する
 * @param id - TodoのID (UUID)
 * @param data - 更新するデータ（titleまたはcompleted）
 * @returns 更新されたTodo
 */
export async function updateTodo(id: string, data: Partial<Pick<Todo, "title" | "completed">>): Promise<Todo> {
  const [todo] = await db
    .update(todosTable)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(todosTable.id, id))
    .returning();
  return todo;
}