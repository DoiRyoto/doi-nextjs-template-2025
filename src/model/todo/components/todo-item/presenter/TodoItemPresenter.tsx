"use client";

import { Button } from "@/common/components/ui/Button";
import { Text } from "@/common/components/ui/Text";
import { deleteTodo, toggleTodo } from "@/model/todo/actions";

import type { Todo } from "../../../type";

/**
 * TodoItemPresenterコンポーネントのProps
 */
interface TodoItemPresenterProps {
  /** 表示するTodo */
  todo: Todo;
}

/**
 * TodoItemのプレゼンテーション層（Client Component）
 * インタラクティブなUIとイベントハンドラを担当
 */
export function TodoItemPresenter({ todo }: TodoItemPresenterProps) {
  const handleToggle = async () => {
    await toggleTodo(todo.id, !todo.completed);
  };

  const handleDelete = async () => {
    await deleteTodo(todo.id);
  };

  return (
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={handleToggle}
        className="h-5 w-5"
      />
      <Text
        as="span"
        className={`flex-1 ${todo.completed ? "line-through" : ""}`}
        color={todo.completed ? "muted" : "default"}
      >
        {todo.title}
      </Text>
      <Button onClick={handleDelete} variant="danger" className="py-1 text-sm">
        Delete
      </Button>
    </div>
  );
}
