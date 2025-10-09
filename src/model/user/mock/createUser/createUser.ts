import type { User } from "../../type";

/**
 * createUserのモック実装
 * @param name - ユーザー名
 * @param email - メールアドレス
 * @returns 作成されたUserを返すPromise
 */
export const mockCreateUser = async (name: string, email: string): Promise<User> => {
  return {
    id: crypto.randomUUID(),
    name,
    email,
    createdAt: new Date(),
  };
};
