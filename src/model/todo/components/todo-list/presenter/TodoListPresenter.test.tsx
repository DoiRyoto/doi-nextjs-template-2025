import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { TodoListPresenter } from "./TodoListPresenter";

import type { Todo } from "../../../type";

// TodoItemPresenterをモック
vi.mock("../../todo-item/presenter", () => ({
  TodoItemPresenter: ({ todo }: { todo: { id: string } }) => (
    <div data-testid={`todo-item-${todo.id}`}>Mock TodoItem {todo.id}</div>
  ),
}));

const mockTodos: Todo[] = [
  {
    id: "660e8400-e29b-41d4-a716-446655440001",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    title: "First Todo",
    completed: false,
    createdAt: new Date("2025-01-01T10:00:00Z"),
    updatedAt: new Date("2025-01-01T10:00:00Z"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440002",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    title: "Second Todo",
    completed: true,
    createdAt: new Date("2025-01-02T10:00:00Z"),
    updatedAt: new Date("2025-01-02T10:00:00Z"),
  },
];

describe("TodoListPresenter", () => {
  it("renders empty state when todos array is empty", () => {
    render(<TodoListPresenter todos={[]} />);
    expect(screen.getByText("No todos yet. Add one above!")).toBeInTheDocument();
  });

  it("renders todo items when todos exist", () => {
    render(<TodoListPresenter todos={mockTodos} />);
    expect(screen.getByTestId("todo-item-660e8400-e29b-41d4-a716-446655440001")).toBeInTheDocument();
    expect(screen.getByTestId("todo-item-660e8400-e29b-41d4-a716-446655440002")).toBeInTheDocument();
  });

  it("renders correct number of todo items", () => {
    render(<TodoListPresenter todos={mockTodos} />);
    const todoItems = screen.getAllByTestId(/todo-item-/);
    expect(todoItems).toHaveLength(2);
  });

  it("does not render empty state when todos exist", () => {
    render(<TodoListPresenter todos={mockTodos} />);
    expect(screen.queryByText("No todos yet. Add one above!")).not.toBeInTheDocument();
  });
});
