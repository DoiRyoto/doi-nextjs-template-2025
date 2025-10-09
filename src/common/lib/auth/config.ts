/**
 * 認証関連の設定を一元管理
 */

/** Supabase環境変数 */
export const getSupabaseConfig = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error('Supabase environment variables are not set');
  }

  return {
    url,
    anonKey,
  };
};

/** 認証が不要な公開パス */
export const PUBLIC_PATHS = ['/', '/signin', '/signup', '/auth/callback'] as const;

/** 認証済みユーザーがアクセスできない認証ページ */
export const AUTH_PAGES = ['/signin', '/signup'] as const;

type PublicPath = (typeof PUBLIC_PATHS)[number];
type AuthPage = (typeof AUTH_PAGES)[number];

/**
 * パスが公開パスかどうかを判定
 */
export const isPublicPath = (pathname: string): pathname is PublicPath => {
  return PUBLIC_PATHS.some((path) => path === pathname);
};

/**
 * パスが認証ページかどうかを判定
 */
export const isAuthPage = (pathname: string): pathname is AuthPage => {
  return AUTH_PAGES.some((page) => page === pathname);
};