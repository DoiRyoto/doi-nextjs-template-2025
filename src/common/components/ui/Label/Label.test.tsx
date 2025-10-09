import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Label } from "./Label";

describe("Label", () => {
  it("renders with children", () => {
    render(<Label>Test Label</Label>);
    expect(screen.getByText("Test Label")).toBeInTheDocument();
  });

  it("renders with small size", () => {
    render(<Label size="sm">Small Label</Label>);
    const label = screen.getByText("Small Label");
    expect(label).toHaveClass("text-xs");
  });

  it("renders with medium size", () => {
    render(<Label size="md">Medium Label</Label>);
    const label = screen.getByText("Medium Label");
    expect(label).toHaveClass("text-sm");
  });

  it("renders with large size", () => {
    render(<Label size="lg">Large Label</Label>);
    const label = screen.getByText("Large Label");
    expect(label).toHaveClass("text-base");
  });

  it("renders with required asterisk", () => {
    render(<Label required>Required Label</Label>);
    const label = screen.getByText("Required Label");
    expect(label).toHaveClass("after:content-['*']");
  });

  it("renders with htmlFor attribute", () => {
    render(<Label htmlFor="test-input">Label</Label>);
    const label = screen.getByText("Label");
    expect(label).toHaveAttribute("for", "test-input");
  });

  it("applies custom className", () => {
    render(<Label className="custom-class">Custom</Label>);
    const label = screen.getByText("Custom");
    expect(label).toHaveClass("custom-class");
  });
});
