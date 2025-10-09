import { mockTodos } from "../data";

/**
 * deleteTodoのモック実装
 * @param id - 削除するTodoのID
 * @returns Todoが削除された時に解決されるPromise
 * @throws 指定されたIDのTodoが見つからない場合エラー
 */
export const mockDeleteTodo = async (id: string): Promise<void> => {
  const index = mockTodos.findIndex((t) => t.id === id);
  if (index === -1) {
    throw new Error(`Todo with id ${id} not found`);
  }
  // 実際の実装では配列から削除する
  return Promise.resolve();
};
