"use client";

import { useState } from "react";

import { Button } from "@/common/components/ui/Button";
import { Input } from "@/common/components/ui/Input";
import { createTodo } from "@/model/todo/actions";

/**
 * TodoFormPresenterコンポーネントのProps
 */
interface TodoFormPresenterProps {
  /** ユーザーID */
  userId: string;
}

/**
 * TodoFormのプレゼンテーション層（Client Component）
 * インタラクティブなUIとイベントハンドラを担当
 */
export function TodoFormPresenter({ userId }: TodoFormPresenterProps) {
  const [title, setTitle] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await createTodo(userId, title);
    setTitle("");
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
      <Input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a new todo..."
        className="flex-1"
      />
      <Button type="submit" variant="primary">
        Add
      </Button>
    </form>
  );
}
