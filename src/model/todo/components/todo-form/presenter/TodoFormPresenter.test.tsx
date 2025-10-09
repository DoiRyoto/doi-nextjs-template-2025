import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi } from "vitest";

import { TodoFormPresenter } from "./TodoFormPresenter";

// Server Actionsをモック
vi.mock("../../../actions", () => ({
  createTodo: vi.fn(),
}));

describe("TodoFormPresenter", () => {
  it("renders input field and submit button", () => {
    render(<TodoFormPresenter userId="user-1" />);
    expect(screen.getByPlaceholderText("Add a new todo...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add/i })).toBeInTheDocument();
  });

  it("updates input value when user types", () => {
    render(<TodoFormPresenter userId="user-1" />);
    const input = screen.getByPlaceholderText("Add a new todo...") as HTMLInputElement;

    fireEvent.change(input, { target: { value: "New Todo" } });
    expect(input.value).toBe("New Todo");
  });

  it("clears input after form submission", async () => {
    render(<TodoFormPresenter userId="user-1" />);
    const input = screen.getByPlaceholderText("Add a new todo...") as HTMLInputElement;
    const form = input.closest("form")!;

    fireEvent.change(input, { target: { value: "New Todo" } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(input.value).toBe("");
    });
  });

  it("does not submit when input is empty", () => {
    render(<TodoFormPresenter userId="user-1" />);
    const input = screen.getByPlaceholderText("Add a new todo...") as HTMLInputElement;
    const form = input.closest("form")!;

    fireEvent.submit(form);

    // Input should remain empty (no error thrown)
    expect(input.value).toBe("");
  });

  it("does not submit when input contains only whitespace", () => {
    render(<TodoFormPresenter userId="user-1" />);
    const input = screen.getByPlaceholderText("Add a new todo...") as HTMLInputElement;
    const form = input.closest("form")!;

    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.submit(form);

    // Input should keep the whitespace value (validation prevents submission)
    expect(input.value).toBe("   ");
  });
});
