import { type Page } from '@playwright/test';

/**
 * Helper function to sign up a test user
 */
export async function signUp(
  page: Page,
  email: string,
  password: string
): Promise<void> {
  await page.goto('/signup');

  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('#confirmPassword').fill(password);

  await page.getByRole('button', { name: 'サインアップ' }).click();
}

/**
 * Helper function to sign in a test user
 */
export async function signIn(
  page: Page,
  email: string,
  password: string
): Promise<void> {
  await page.goto('/signin');

  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);

  await page.getByRole('button', { name: 'サインイン' }).click();
}

/**
 * Helper function to sign out
 */
export async function signOut(page: Page): Promise<void> {
  // Clear cookies to sign out
  await page.context().clearCookies();
}

/**
 * Generate a unique test user email
 */
export function generateTestEmail(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  return `test-${timestamp}-${random}@example.com`;
}

/**
 * Constants for test credentials
 */
export const TEST_USER = {
  email: 'test@example.com',
  password: 'testpassword123',
};