import { createBrowserClient } from '@supabase/ssr';

import { getSupabaseConfig } from '../auth/config';

export function createClient() {
  const { url, anonKey } = getSupabaseConfig();
  return createBrowserClient(url, anonKey);
}