import { mockTodos } from "../data";

import type { Todo } from "../../type";

/**
 * updateTodoTitleのモック実装
 * @param id - 更新するTodoのID
 * @param title - 新しいタイトル
 * @returns 更新されたTodoを返すPromise
 * @throws 指定されたIDのTodoが見つからない場合エラー
 */
export const mockUpdateTodoTitle = async (id: string, title: string): Promise<Todo> => {
  const todo = mockTodos.find((t) => t.id === id);
  if (!todo) {
    throw new Error(`Todo with id ${id} not found`);
  }
  return {
    ...todo,
    title,
    updatedAt: new Date(),
  };
};
