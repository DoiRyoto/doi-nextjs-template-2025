"use server";

import { revalidatePath } from "next/cache";

import { serverTypedPatch } from "@/common/lib/server-fetch-client";

import { userSchema } from "../../type";

/**
 * ユーザー情報を更新するServer Action
 * @param id - ユーザーID
 * @param updates - 更新する情報
 * @returns 更新されたUser
 */
export async function updateUser(
  id: number,
  updates: { name?: string; email?: string }
) {
  const user = await serverTypedPatch(
    `/api/users/${id}`,
    userSchema,
    updates
  );
  revalidatePath("/users");
  return user;
}
