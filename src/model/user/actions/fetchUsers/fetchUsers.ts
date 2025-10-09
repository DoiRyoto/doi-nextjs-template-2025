"use server";

import { serverTypedGet } from "@/common/lib/server-fetch-client";

import { usersSchema } from "../../type";

/**
 * 全ユーザーを取得するServer Action
 * @returns Userの配列
 */
export async function fetchUsers() {
  const users = await serverTypedGet(
    "/api/users",
    usersSchema
  );
  return users;
}
