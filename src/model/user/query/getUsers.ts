import { desc } from "drizzle-orm";

import { db } from "@/common/lib/db";
import { usersTable } from "@/common/lib/db/schema";

import type { User } from "../type";

/**
 * 全ユーザーを取得する
 * @returns Userの配列（作成日時の降順）
 */
export async function getUsers(): Promise<User[]> {
  return db
    .select()
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt));
}
