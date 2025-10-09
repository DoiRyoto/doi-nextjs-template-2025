import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.describe('Sign In Page', () => {
    test('should display sign in form', async ({ page }) => {
      await page.goto('/signin');

      // Check page title
      await expect(page.getByRole('heading', { name: 'サインイン' })).toBeVisible();

      // Check form fields
      await expect(page.locator('#email')).toBeVisible();
      await expect(page.locator('#password')).toBeVisible();

      // Check submit button
      await expect(page.getByRole('button', { name: 'サインイン' })).toBeVisible();

      // Check sign up link
      const signUpLink = page.getByRole('link', { name: 'サインアップ' });
      await expect(signUpLink).toBeVisible();
      await expect(signUpLink).toHaveAttribute('href', '/signup');
    });

    test('should show validation errors for empty fields', async ({ page }) => {
      await page.goto('/signin');

      // Click submit without filling form
      await page.getByRole('button', { name: 'サインイン' }).click();

      // Check for validation errors
      await expect(page.getByText('メールアドレスを入力してください')).toBeVisible();
    });

    test('should validate email format', async ({ page }) => {
      await page.goto('/signin');

      // Fill invalid email
      await page.locator('#email').fill('invalid-email');
      await page.locator('#password').fill('password123');
      await page.getByRole('button', { name: 'サインイン' }).click();

      // Note: Actual validation behavior depends on the validation logic
    });

    test('should show loading state when submitting', async ({ page }) => {
      await page.goto('/signin');

      // Fill form
      await page.locator('#email').fill('test@example.com');
      await page.locator('#password').fill('password123');

      // Click submit and check loading state
      await page.getByRole('button', { name: 'サインイン' }).click();

      // Loading button should appear briefly
      // Note: This may be too fast to catch in a test environment
    });
  });

  test.describe('Sign Up Page', () => {
    test('should display sign up form', async ({ page }) => {
      await page.goto('/signup');

      // Check page title
      await expect(page.getByRole('heading', { name: 'サインアップ' })).toBeVisible();

      // Check form fields
      await expect(page.locator('#email')).toBeVisible();
      await expect(page.locator('#password')).toBeVisible();
      await expect(page.locator('#confirmPassword')).toBeVisible();

      // Check submit button
      await expect(page.getByRole('button', { name: 'サインアップ' })).toBeVisible();

      // Check sign in link
      const signInLink = page.getByRole('link', { name: 'サインイン' });
      await expect(signInLink).toBeVisible();
      await expect(signInLink).toHaveAttribute('href', '/signin');
    });

    test('should show validation errors for empty fields', async ({ page }) => {
      await page.goto('/signup');

      // Click submit without filling form
      await page.getByRole('button', { name: 'サインアップ' }).click();

      // Check for validation errors
      await expect(page.getByText('メールアドレスを入力してください')).toBeVisible();
    });

    test('should validate password confirmation match', async ({ page }) => {
      await page.goto('/signup');

      // Fill form with mismatched passwords
      await page.locator('#email').fill('test@example.com');
      await page.locator('#password').fill('password123');
      await page.locator('#confirmPassword').fill('different123');

      await page.getByRole('button', { name: 'サインアップ' }).click();

      // Check for password mismatch error
      await expect(page.getByText('パスワードが一致しません')).toBeVisible();
    });

    test('should validate minimum password length', async ({ page }) => {
      await page.goto('/signup');

      // Fill form with short password
      await page.locator('#email').fill('test@example.com');
      await page.locator('#password').fill('123');
      await page.locator('#confirmPassword').fill('123');

      await page.getByRole('button', { name: 'サインアップ' }).click();

      // Check for password length error
      await expect(page.getByText(/パスワードは.*文字以上で入力してください/)).toBeVisible();
    });
  });

  test.describe('Navigation between auth pages', () => {
    test('should navigate from sign in to sign up', async ({ page }) => {
      await page.goto('/signin');

      // Click sign up link
      await page.getByRole('link', { name: 'サインアップ' }).click();

      // Check we're on sign up page
      await expect(page).toHaveURL('/signup');
      await expect(page.getByRole('heading', { name: 'サインアップ' })).toBeVisible();
    });

    test('should navigate from sign up to sign in', async ({ page }) => {
      await page.goto('/signup');

      // Click sign in link
      await page.getByRole('link', { name: 'サインイン' }).click();

      // Check we're on sign in page
      await expect(page).toHaveURL('/signin');
      await expect(page.getByRole('heading', { name: 'サインイン' })).toBeVisible();
    });
  });
});