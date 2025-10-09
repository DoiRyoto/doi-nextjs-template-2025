import { eq, desc } from "drizzle-orm";

import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";

import type { Todo } from "../type";

/**
 * 指定されたユーザーの全Todoを取得する
 * @param userId - ユーザーID
 * @returns Todoの配列（作成日時の降順）
 */
export async function getTodos(userId: string): Promise<Todo[]> {
  return db
    .select()
    .from(todosTable)
    .where(eq(todosTable.userId, userId))
    .orderBy(desc(todosTable.createdAt));
}