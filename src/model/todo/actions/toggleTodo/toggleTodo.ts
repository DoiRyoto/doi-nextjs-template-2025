"use server";

import { revalidatePath } from "next/cache";

import { serverTypedPatch } from "@/common/lib/server-fetch-client";

import { todoSchema } from "../../type";

/**
 * Todoの完了状態を切り替えるServer Action
 * @param id - TodoのID (UUID)
 * @param completed - 新しい完了状態
 * @returns 更新されたTodo
 */
export async function toggleTodo(id: string, completed: boolean) {
  const todo = await serverTypedPatch(
    `/api/todos/${id}`,
    todoSchema,
    { completed }
  );
  revalidatePath("/todos");
  return todo;
}
