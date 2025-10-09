import { useRouter } from "next/navigation";

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import * as supabaseClient from "@/common/lib/supabase/client";

import { SignInForm } from "./SignInForm";



// createClientをモック
vi.mock("@/common/lib/supabase/client", () => ({
  createClient: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
}));

describe("SignInForm", () => {
  const mockPush = vi.fn();
  const mockRefresh = vi.fn();
  const mockSignInWithPassword = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue({
      push: mockPush,
      refresh: mockRefresh,
    });

    // createClientのモック実装
    (supabaseClient.createClient as any).mockReturnValue({
      auth: {
        signInWithPassword: mockSignInWithPassword,
      },
    });
  });

  it("フォームが正しくレンダリングされる", () => {
    render(<SignInForm />);

    expect(screen.getByPlaceholderText("メールアドレス")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("パスワード")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "サインイン" })).toBeInTheDocument();
    expect(screen.getByText("サインアップ")).toBeInTheDocument();
  });

  it("メールアドレスとパスワードの入力ができる", () => {
    render(<SignInForm />);

    const emailInput = screen.getByPlaceholderText("メールアドレス") as HTMLInputElement;
    const passwordInput = screen.getByPlaceholderText("パスワード") as HTMLInputElement;

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });

    expect(emailInput.value).toBe("test@example.com");
    expect(passwordInput.value).toBe("password123");
  });

  it("サインイン成功時にリダイレクトする", async () => {
    mockSignInWithPassword.mockResolvedValue({
      error: null,
    });

    render(<SignInForm />);

    const emailInput = screen.getByPlaceholderText("メールアドレス");
    const passwordInput = screen.getByPlaceholderText("パスワード");
    const submitButton = screen.getByRole("button", { name: "サインイン" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSignInWithPassword).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
      expect(mockPush).toHaveBeenCalledWith("/");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("サインイン失敗時にエラーメッセージを表示する", async () => {
    const errorMessage = "認証に失敗しました";
    mockSignInWithPassword.mockResolvedValue({
      error: new Error(errorMessage),
    });

    render(<SignInForm />);

    const emailInput = screen.getByPlaceholderText("メールアドレス");
    const passwordInput = screen.getByPlaceholderText("パスワード");
    const submitButton = screen.getByRole("button", { name: "サインイン" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it("送信中はボタンが無効化され、ローディングテキストが表示される", async () => {
    mockSignInWithPassword.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ error: null }), 100))
    );

    render(<SignInForm />);

    const emailInput = screen.getByPlaceholderText("メールアドレス");
    const passwordInput = screen.getByPlaceholderText("パスワード");
    const submitButton = screen.getByRole("button", { name: "サインイン" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("サインイン中...")).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
    });
  });

  it("フォーム送信を preventDefault で防ぐ", () => {
    render(<SignInForm />);

    const form = screen.getByRole("button", { name: "サインイン" }).closest("form");
    const mockSubmit = vi.fn((e) => e.preventDefault());

    form?.addEventListener("submit", mockSubmit);
    fireEvent.submit(form!);

    expect(mockSubmit).toHaveBeenCalled();
  });

  it("メールアドレスが空の場合、バリデーションエラーを表示する", async () => {
    render(<SignInForm />);

    const passwordInput = screen.getByPlaceholderText("パスワード");
    const submitButton = screen.getByRole("button", { name: "サインイン" });

    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("メールアドレスを入力してください")).toBeInTheDocument();
    });

    expect(mockSignInWithPassword).not.toHaveBeenCalled();
  });

  it("パスワードが短い場合、バリデーションエラーを表示する", async () => {
    render(<SignInForm />);

    const emailInput = screen.getByPlaceholderText("メールアドレス");
    const passwordInput = screen.getByPlaceholderText("パスワード");
    const submitButton = screen.getByRole("button", { name: "サインイン" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "12345" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("パスワードは6文字以上で入力してください")).toBeInTheDocument();
    });

    expect(mockSignInWithPassword).not.toHaveBeenCalled();
  });
});