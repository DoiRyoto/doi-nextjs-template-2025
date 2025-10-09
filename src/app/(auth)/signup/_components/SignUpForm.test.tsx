import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { createUser } from "@/model/user/actions";

import { SignUpForm } from "./SignUpForm";


vi.mock("@/model/user/actions", () => ({
  createUser: vi.fn(),
}));

describe("SignUpForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("フォームが正しくレンダリングされる", () => {
    render(<SignUpForm />);

    expect(screen.getByLabelText("メールアドレス")).toBeInTheDocument();
    expect(screen.getByLabelText("パスワード")).toBeInTheDocument();
    expect(screen.getByLabelText("パスワード（確認）")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "サインアップ" })).toBeInTheDocument();
    expect(screen.getByText("サインイン")).toBeInTheDocument();
  });

  it("メールアドレスとパスワードの入力ができる", () => {
    render(<SignUpForm />);

    const emailInput = screen.getByLabelText("メールアドレス") as HTMLInputElement;
    const passwordInput = screen.getByLabelText("パスワード") as HTMLInputElement;
    const confirmPasswordInput = screen.getByLabelText("パスワード（確認）") as HTMLInputElement;

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.change(confirmPasswordInput, { target: { value: "password123" } });

    expect(emailInput.value).toBe("test@example.com");
    expect(passwordInput.value).toBe("password123");
    expect(confirmPasswordInput.value).toBe("password123");
  });

  it("パスワードが一致しない場合エラーメッセージを表示する", async () => {
    render(<SignUpForm />);

    const emailInput = screen.getByLabelText("メールアドレス");
    const passwordInput = screen.getByLabelText("パスワード");
    const confirmPasswordInput = screen.getByLabelText("パスワード（確認）");
    const submitButton = screen.getByRole("button", { name: "サインアップ" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.change(confirmPasswordInput, { target: { value: "password456" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("パスワードが一致しません")).toBeInTheDocument();
    });

    expect(createUser).not.toHaveBeenCalled();
  });

  it("パスワードが6文字未満の場合エラーメッセージを表示する", async () => {
    render(<SignUpForm />);

    const emailInput = screen.getByLabelText("メールアドレス");
    const passwordInput = screen.getByLabelText("パスワード");
    const confirmPasswordInput = screen.getByLabelText("パスワード（確認）");
    const submitButton = screen.getByRole("button", { name: "サインアップ" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "12345" } });
    fireEvent.change(confirmPasswordInput, { target: { value: "12345" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("パスワードは6文字以上で入力してください")).toBeInTheDocument();
    });

    expect(createUser).not.toHaveBeenCalled();
  });

  it("サインアップ成功時に成功メッセージを表示する", async () => {
    (createUser as any).mockResolvedValue({
      success: true,
      user: { id: 1, email: "test@example.com" },
    });

    render(<SignUpForm />);

    const emailInput = screen.getByLabelText("メールアドレス");
    const passwordInput = screen.getByLabelText("パスワード");
    const confirmPasswordInput = screen.getByLabelText("パスワード（確認）");
    const submitButton = screen.getByRole("button", { name: "サインアップ" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.change(confirmPasswordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createUser).toHaveBeenCalledWith("test@example.com", "password123", undefined);
      expect(screen.getByText("サインアップが完了しました")).toBeInTheDocument();
      expect(
        screen.getByText("確認メールを送信しました。メール内のリンクをクリックしてアカウントを有効化してください。")
      ).toBeInTheDocument();
      expect(screen.getByText("サインインページへ →")).toBeInTheDocument();
    });
  });

  it("サインアップ失敗時にエラーメッセージを表示する", async () => {
    const errorMessage = "メールアドレスは既に使用されています";
    (createUser as any).mockRejectedValue(new Error(errorMessage));

    render(<SignUpForm />);

    const emailInput = screen.getByLabelText("メールアドレス");
    const passwordInput = screen.getByLabelText("パスワード");
    const confirmPasswordInput = screen.getByLabelText("パスワード（確認）");
    const submitButton = screen.getByRole("button", { name: "サインアップ" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.change(confirmPasswordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it("送信中はボタンが無効化され、ローディングテキストが表示される", async () => {
    (createUser as any).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ success: true }), 100))
    );

    render(<SignUpForm />);

    const emailInput = screen.getByLabelText("メールアドレス");
    const passwordInput = screen.getByLabelText("パスワード");
    const confirmPasswordInput = screen.getByLabelText("パスワード（確認）");
    const submitButton = screen.getByRole("button", { name: "サインアップ" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.change(confirmPasswordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("登録中...")).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
    });
  });

  it("成功後はフォームが非表示になり成功メッセージのみ表示される", async () => {
    (createUser as any).mockResolvedValue({
      success: true,
      user: { id: 1, email: "test@example.com" },
    });

    render(<SignUpForm />);

    const emailInput = screen.getByLabelText("メールアドレス");
    const passwordInput = screen.getByLabelText("パスワード");
    const confirmPasswordInput = screen.getByLabelText("パスワード（確認）");
    const submitButton = screen.getByRole("button", { name: "サインアップ" });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.change(confirmPasswordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("サインアップが完了しました")).toBeInTheDocument();
      expect(screen.queryByLabelText("メールアドレス")).not.toBeInTheDocument();
      expect(screen.queryByLabelText("パスワード")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "サインアップ" })).not.toBeInTheDocument();
    });
  });
});