import { eq } from "drizzle-orm";

import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";

/**
 * Todoを削除する
 * @param id - 削除するTodoのID (UUID)
 */
export async function deleteTodo(id: string): Promise<void> {
  await db.delete(todosTable).where(eq(todosTable.id, id));
}