"use server";

import { revalidatePath } from "next/cache";

import { serverTypedPatch } from "@/common/lib/server-fetch-client";

import { todoSchema } from "../../type";

/**
 * Todoのタイトルを更新するServer Action
 * @param id - TodoのID
 * @param title - 新しいタイトル
 * @returns 更新されたTodo
 */
export async function updateTodoTitle(id: number, title: string) {
  const todo = await serverTypedPatch(
    `/api/todos/${id}`,
    todoSchema,
    { title }
  );
  revalidatePath("/todos");
  return todo;
}
