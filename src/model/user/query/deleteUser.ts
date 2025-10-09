import { eq } from "drizzle-orm";

import { db } from "@/common/lib/db";
import { usersTable } from "@/common/lib/db/schema";

/**
 * ユーザーを削除する
 * @param id - ユーザーID (UUID)
 */
export async function deleteUser(id: string): Promise<void> {
  await db
    .delete(usersTable)
    .where(eq(usersTable.id, id));
}
