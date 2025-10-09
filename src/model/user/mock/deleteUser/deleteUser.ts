import { mockUsers } from "../data";

/**
 * deleteUserのモック実装
 * @param id - 削除するUserのID
 * @returns Userが削除された時に解決されるPromise
 * @throws 指定されたIDのUserが見つからない場合エラー
 */
export const mockDeleteUser = async (id: string): Promise<void> => {
  const index = mockUsers.findIndex((u) => u.id === id);
  if (index === -1) {
    throw new Error(`User with id ${id} not found`);
  }
  // 実際の実装では配列から削除する
  return Promise.resolve();
};
