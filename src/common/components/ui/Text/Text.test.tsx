import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Text } from "./Text";

describe("Text", () => {
  it("renders with children", () => {
    render(<Text>Hello World</Text>);
    expect(screen.getByText("Hello World")).toBeInTheDocument();
  });

  it("renders as p by default", () => {
    const { container } = render(<Text>Content</Text>);
    expect(container.querySelector("p")).toBeInTheDocument();
  });

  it("renders with xs size", () => {
    render(<Text size="xs">Extra Small</Text>);
    const text = screen.getByText("Extra Small");
    expect(text).toHaveClass("text-xs");
  });

  it("renders with sm size", () => {
    render(<Text size="sm">Small</Text>);
    const text = screen.getByText("Small");
    expect(text).toHaveClass("text-sm");
  });

  it("renders with md size", () => {
    render(<Text size="md">Medium</Text>);
    const text = screen.getByText("Medium");
    expect(text).toHaveClass("text-base");
  });

  it("renders with lg size", () => {
    render(<Text size="lg">Large</Text>);
    const text = screen.getByText("Large");
    expect(text).toHaveClass("text-lg");
  });

  it("renders with xl size", () => {
    render(<Text size="xl">Extra Large</Text>);
    const text = screen.getByText("Extra Large");
    expect(text).toHaveClass("text-xl");
  });

  it("renders with 2xl size", () => {
    render(<Text size="2xl">2X Large</Text>);
    const text = screen.getByText("2X Large");
    expect(text).toHaveClass("text-2xl");
  });

  it("renders with normal weight", () => {
    render(<Text weight="normal">Normal</Text>);
    const text = screen.getByText("Normal");
    expect(text).toHaveClass("font-normal");
  });

  it("renders with medium weight", () => {
    render(<Text weight="medium">Medium</Text>);
    const text = screen.getByText("Medium");
    expect(text).toHaveClass("font-medium");
  });

  it("renders with semibold weight", () => {
    render(<Text weight="semibold">Semibold</Text>);
    const text = screen.getByText("Semibold");
    expect(text).toHaveClass("font-semibold");
  });

  it("renders with bold weight", () => {
    render(<Text weight="bold">Bold</Text>);
    const text = screen.getByText("Bold");
    expect(text).toHaveClass("font-bold");
  });

  it("renders with default color", () => {
    render(<Text color="default">Default</Text>);
    const text = screen.getByText("Default");
    expect(text).toHaveClass("text-text-gray-deep");
  });

  it("renders with muted color", () => {
    render(<Text color="muted">Muted</Text>);
    const text = screen.getByText("Muted");
    expect(text).toHaveClass("text-text-gray");
  });

  it("renders with primary color", () => {
    render(<Text color="primary">Primary</Text>);
    const text = screen.getByText("Primary");
    expect(text).toHaveClass("text-text-primary");
  });

  it("renders with danger color", () => {
    render(<Text color="danger">Danger</Text>);
    const text = screen.getByText("Danger");
    expect(text).toHaveClass("text-text-danger");
  });

  it("renders with left align", () => {
    render(<Text align="left">Left</Text>);
    const text = screen.getByText("Left");
    expect(text).toHaveClass("text-left");
  });

  it("renders with center align", () => {
    render(<Text align="center">Center</Text>);
    const text = screen.getByText("Center");
    expect(text).toHaveClass("text-center");
  });

  it("renders with right align", () => {
    render(<Text align="right">Right</Text>);
    const text = screen.getByText("Right");
    expect(text).toHaveClass("text-right");
  });

  it("renders as span when as prop is span", () => {
    const { container } = render(<Text as="span">Span</Text>);
    expect(container.querySelector("span")).toBeInTheDocument();
  });

  it("renders as div when as prop is div", () => {
    const { container } = render(<Text as="div">Div</Text>);
    expect(container.querySelector("div")).toBeInTheDocument();
  });

  it("renders as child component when asChild is true", () => {
    render(
      <Text asChild>
        <a href="/test">Link</a>
      </Text>
    );
    const link = screen.getByRole("link", { name: "Link" });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/test");
  });

  it("applies custom className", () => {
    render(<Text className="custom-class">Custom</Text>);
    const text = screen.getByText("Custom");
    expect(text).toHaveClass("custom-class");
  });

  it("combines multiple variants", () => {
    render(
      <Text size="lg" weight="bold" color="primary" align="center">
        Combined
      </Text>
    );
    const text = screen.getByText("Combined");
    expect(text).toHaveClass("text-lg");
    expect(text).toHaveClass("font-bold");
    expect(text).toHaveClass("text-text-primary");
    expect(text).toHaveClass("text-center");
  });
});
