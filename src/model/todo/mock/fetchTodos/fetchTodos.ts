import { mockTodos } from "../data";

import type { Todo } from "../../type";

/**
 * fetchTodosのモック実装
 * @param userId - Todoを取得するユーザーのID
 * @returns Todoの配列を返すPromise
 */
export const mockFetchTodos = async (userId: string): Promise<Todo[]> => {
  return mockTodos.filter((todo) => todo.userId === userId);
};
