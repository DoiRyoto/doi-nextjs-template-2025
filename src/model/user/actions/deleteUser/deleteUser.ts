"use server";

import { revalidatePath } from "next/cache";

import { z } from "zod";

import { serverTypedDelete } from "@/common/lib/server-fetch-client";

/**
 * ユーザーを削除するServer Action
 * @param id - ユーザーID
 */
export async function deleteUser(id: string) {
  await serverTypedDelete(`/api/users/${id}`, z.void());
  revalidatePath("/users");
}
