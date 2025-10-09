"use server";

import { revalidatePath } from "next/cache";

import { serverTypedPost } from "@/common/lib/server-fetch-client";

import { todoSchema } from "../../type";

/**
 * 新しいTodoを作成するServer Action
 * @param userId - ユーザーID
 * @param title - Todoのタイトル
 * @returns 作成されたTodo
 */
export async function createTodo(userId: string, title: string) {
  const todo = await serverTypedPost(
    "/api/todos",
    todoSchema,
    { userId, title }
  );
  revalidatePath("/todos");
  return todo;
}
