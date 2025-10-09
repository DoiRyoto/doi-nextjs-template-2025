import { TodoListPresenter } from "./TodoListPresenter";

import type { Todo } from "../../../type";
import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "Todo/TodoListPresenter",
  component: TodoListPresenter,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof TodoListPresenter>;

export default meta;
type Story = StoryObj<typeof meta>;

const mockTodos: Todo[] = [
  {
    id: "660e8400-e29b-41d4-a716-446655440001",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    title: "Complete the project",
    completed: false,
    createdAt: new Date("2025-01-01T10:00:00Z"),
    updatedAt: new Date("2025-01-01T10:00:00Z"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440002",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    title: "Review pull requests",
    completed: true,
    createdAt: new Date("2025-01-02T10:00:00Z"),
    updatedAt: new Date("2025-01-02T10:00:00Z"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440003",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    title: "Write documentation",
    completed: false,
    createdAt: new Date("2025-01-03T10:00:00Z"),
    updatedAt: new Date("2025-01-03T10:00:00Z"),
  },
];

export const Empty: Story = {
  args: {
    todos: [],
  },
};

export const WithTodos: Story = {
  args: {
    todos: mockTodos,
  },
};

export const SingleTodo: Story = {
  args: {
    todos: [mockTodos[0]],
  },
};

export const AllCompleted: Story = {
  args: {
    todos: mockTodos.map((todo) => ({ ...todo, completed: true })),
  },
};

export const ManyTodos: Story = {
  args: {
    todos: Array.from({ length: 10 }, (_, i) => ({
      id: `660e8400-e29b-41d4-a716-44665544000${i + 1}`,
      userId: "550e8400-e29b-41d4-a716-446655440001",
      title: `Todo item ${i + 1}`,
      completed: i % 2 === 0,
      createdAt: new Date(`2025-01-0${(i % 9) + 1}T10:00:00Z`),
      updatedAt: new Date(`2025-01-0${(i % 9) + 1}T10:00:00Z`),
    })),
  },
};
