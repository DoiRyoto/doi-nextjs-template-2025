import { eq } from "drizzle-orm";

import { db } from "@/common/lib/db";
import { usersTable } from "@/common/lib/db/schema";

import type { User } from "../type";

/**
 * IDでユーザーを取得する
 * @param id - ユーザーID (UUID)
 * @returns ユーザー情報または undefined
 */
export async function getUserById(id: string): Promise<User | undefined> {
  const users = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, id))
    .limit(1);

  return users[0];
}
