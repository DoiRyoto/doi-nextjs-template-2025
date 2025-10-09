"use server";

import { serverTypedGet } from "@/common/lib/server-fetch-client";

import { todoSchema } from "../../type";

/**
 * 指定されたIDのTodoを取得するServer Action
 * @param id - TodoのID
 * @returns Todo
 */
export async function fetchTodoById(id: number) {
  const todo = await serverTypedGet(
    `/api/todos/${id}`,
    todoSchema
  );
  return todo;
}
