"use server";

import { revalidatePath } from "next/cache";

import { z } from "zod";

import { serverTypedDelete } from "@/common/lib/server-fetch-client";

/**
 * Todoを削除するServer Action
 * @param id - 削除するTodoのID (UUID)
 */
export async function deleteTodo(id: string) {
  await serverTypedDelete(
    `/api/todos/${id}`,
    z.object({ success: z.boolean() })
  );
  revalidatePath("/todos");
}
