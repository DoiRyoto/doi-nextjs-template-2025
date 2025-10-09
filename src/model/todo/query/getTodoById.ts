import { eq } from "drizzle-orm";

import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";

import type { Todo } from "../type";

/**
 * 指定されたIDのTodoを取得する
 * @param id - TodoのID (UUID)
 * @returns Todoまたは見つからない場合はundefined
 */
export async function getTodoById(id: string): Promise<Todo | undefined> {
  const [todo] = await db
    .select()
    .from(todosTable)
    .where(eq(todosTable.id, id))
    .limit(1);
  return todo;
}