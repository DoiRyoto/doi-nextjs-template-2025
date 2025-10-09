import { Text } from "@/common/components/ui/Text";

import { TodoItemPresenter } from "../../todo-item/presenter";

import type { Todo } from "../../../type";

/**
 * TodoListPresenterコンポーネントのProps
 */
interface TodoListPresenterProps {
  /** 表示するTodoの配列 */
  todos: Todo[];
}

/**
 * TodoListのプレゼンテーション層（Server Component）
 * TodoList自体にインタラクティブな要素がないためServer Componentのまま
 */
export function TodoListPresenter({ todos }: TodoListPresenterProps) {
  if (todos.length === 0) {
    return (
      <Text align="center" color="muted" className="py-8">
        No todos yet. Add one above!
      </Text>
    );
  }

  return (
    <div className="space-y-2">
      {todos.map((todo) => (
        <TodoItemPresenter key={todo.id} todo={todo} />
      ))}
    </div>
  );
}
