import { createClient } from '../supabase/server';

/**
 * 現在ログインしているユーザーを取得する
 * @returns 現在のユーザー、またはログインしていない場合はnull
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error) {
    console.error('Error fetching user:', error);
    return null;
  }
  return user;
}
