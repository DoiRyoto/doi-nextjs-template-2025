import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Input } from "./Input";

describe("Input", () => {
  it("renders with placeholder", () => {
    render(<Input placeholder="Enter text" />);
    expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument();
  });

  it("renders with default variant", () => {
    render(<Input variant="default" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveClass("border-secondary");
  });

  it("renders with error variant", () => {
    render(<Input variant="error" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveClass("border-danger");
  });

  it("renders with small size", () => {
    render(<Input size="sm" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveClass("text-xs");
  });

  it("renders with medium size", () => {
    render(<Input size="md" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveClass("text-sm");
  });

  it("renders with large size", () => {
    render(<Input size="lg" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveClass("text-base");
  });

  it("can be disabled", () => {
    render(<Input disabled />);
    const input = screen.getByRole("textbox");
    expect(input).toBeDisabled();
    expect(input).toHaveClass("disabled:bg-disabled");
  });

  it("handles user input", async () => {
    const user = userEvent.setup();
    render(<Input />);
    const input = screen.getByRole("textbox");

    await user.type(input, "Hello");
    expect(input).toHaveValue("Hello");
  });

  it("calls onChange handler", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<Input onChange={handleChange} />);
    const input = screen.getByRole("textbox");

    await user.type(input, "Test");
    expect(handleChange).toHaveBeenCalled();
  });

  it("renders with different types", () => {
    const { rerender } = render(<Input type="email" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("type", "email");

    rerender(<Input type="password" />);
    const passwordInput = document.querySelector('input[type="password"]');
    expect(passwordInput).toBeInTheDocument();
  });

  it("applies custom className", () => {
    render(<Input className="custom-class" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveClass("custom-class");
  });
});
