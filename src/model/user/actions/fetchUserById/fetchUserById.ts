"use server";

import { serverTypedGet } from "@/common/lib/server-fetch-client";

import { userSchema } from "../../type";

/**
 * 指定されたIDのユーザーを取得するServer Action
 * @param id - ユーザーID
 * @returns User
 */
export async function fetchUserById(id: number) {
  const user = await serverTypedGet(
    `/api/users/${id}`,
    userSchema
  );
  return user;
}
