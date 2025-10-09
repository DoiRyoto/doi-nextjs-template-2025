import { eq } from "drizzle-orm";

import { db } from "@/common/lib/db";
import { usersTable } from "@/common/lib/db/schema";

import type { User } from "../type";

/**
 * ユーザー情報を更新する
 * @param id - ユーザーID (UUID)
 * @param updates - 更新する情報
 * @returns 更新されたユーザー情報
 */
export async function updateUser(
  id: string,
  updates: Partial<Omit<User, 'id' | 'createdAt'>>
): Promise<User> {
  const [user] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, id))
    .returning();

  return user;
}
