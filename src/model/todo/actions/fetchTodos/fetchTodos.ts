"use server";

import { serverTypedGet } from "@/common/lib/server-fetch-client";

import { todosSchema } from "../../type";

/**
 * 指定されたユーザーの全Todoを取得するServer Action
 * @param userId - ユーザーID
 * @returns Todoの配列
 */
export async function fetchTodos(userId: string) {
  const todos = await serverTypedGet(
    `/api/todos?userId=${userId}`,
    todosSchema
  );
  return todos;
}
