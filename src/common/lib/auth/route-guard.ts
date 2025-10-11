import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { isPublicPath, isAuthPage } from './config';

import type { User } from '@supabase/supabase-js';

/**
 * ルートガードロジック
 * 未認証ユーザーの保護されたページへのアクセスと、
 * 認証済みユーザーの認証ページへのアクセスを制御
 */
export function applyRouteGuard(
  request: NextRequest,
  user: User | null
): NextResponse | null {
  const { pathname } = request.nextUrl;

  // 未認証ユーザーが保護されたページにアクセスしようとした場合
  if (!user && !isPublicPath(pathname)) {
    return NextResponse.redirect(new URL('/signin', request.url));
  }

  // 認証済みユーザーが認証ページにアクセスしようとした場合
  if (user && isAuthPage(pathname)) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return null;
}