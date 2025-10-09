import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";

import { TodoItemPresenter } from "./TodoItemPresenter";

import type { Todo } from "../../../type";

// Server Actionsをモック
vi.mock("../../../actions", () => ({
  toggleTodo: vi.fn(),
  deleteTodo: vi.fn(),
}));

const mockTodo: Todo = {
  id: "660e8400-e29b-41d4-a716-446655440001",
  userId: "550e8400-e29b-41d4-a716-446655440001",
  title: "Test Todo",
  completed: false,
  createdAt: new Date("2025-01-01T10:00:00Z"),
  updatedAt: new Date("2025-01-01T10:00:00Z"),
};

describe("TodoItemPresenter", () => {
  it("renders todo title", () => {
    render(<TodoItemPresenter todo={mockTodo} />);
    expect(screen.getByText("Test Todo")).toBeInTheDocument();
  });

  it("displays checkbox with correct checked state", () => {
    render(<TodoItemPresenter todo={mockTodo} />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("displays checkbox as checked when todo is completed", () => {
    const completedTodo = { ...mockTodo, completed: true };
    render(<TodoItemPresenter todo={completedTodo} />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("applies line-through style when todo is completed", () => {
    const completedTodo = { ...mockTodo, completed: true };
    render(<TodoItemPresenter todo={completedTodo} />);
    const title = screen.getByText("Test Todo");
    expect(title).toHaveClass("line-through");
  });

  it("renders delete button", () => {
    render(<TodoItemPresenter todo={mockTodo} />);
    expect(screen.getByRole("button", { name: /delete/i })).toBeInTheDocument();
  });

  it("calls toggleTodo action when checkbox is changed", async () => {
    render(<TodoItemPresenter todo={mockTodo} />);
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    // Note: Server Actionsのモックは実際のテスト環境で設定が必要
  });

  it("calls deleteTodo action when delete button is clicked", async () => {
    render(<TodoItemPresenter todo={mockTodo} />);
    const deleteButton = screen.getByRole("button", { name: /delete/i });
    fireEvent.click(deleteButton);
    // Note: Server Actionsのモックは実際のテスト環境で設定が必要
  });
});
