import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import { requireSupabase } from './supabase';
import type { UserRow } from '../types/database';

export type AuthResult = { ok: true } | { ok: false; message: string };

export type OAuthProvider = 'google' | 'apple';

// Provider-agnostic social sign-in. Supabase builds the provider URL, we open it
// in a secure in-app browser, then exchange the returned PKCE code for a session.
// Works for any OAuth provider enabled in the Supabase dashboard; the caller
// just passes 'google', 'apple', etc. without this code knowing provider details.
export async function signInWithProvider(provider: OAuthProvider): Promise<AuthResult> {
  const sb = requireSupabase();
  const redirectTo = makeRedirectUri({ path: 'auth-callback' });

  const { data, error } = await sb.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) return { ok: false, message: error.message };
  if (!data?.url) return { ok: false, message: 'Could not start sign in. Please try again.' };

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') {
    return { ok: false, message: 'Sign in was cancelled.' };
  }

  const code = new URL(result.url).searchParams.get('code');
  if (!code) return { ok: false, message: 'Sign in did not complete. Please try again.' };

  const exchange = await sb.auth.exchangeCodeForSession(code);
  if (exchange.error) return { ok: false, message: exchange.error.message };
  return { ok: true };
}

// Customers self register with email and password. full_name and phone travel
// in user metadata and are copied into public.users by the signup trigger.
export async function registerCustomer(params: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
}): Promise<AuthResult> {
  const sb = requireSupabase();
  const { error } = await sb.auth.signUp({
    email: params.email.trim(),
    password: params.password,
    options: { data: { full_name: params.fullName.trim(), phone: params.phone.trim() } },
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const sb = requireSupabase();
  const { error } = await sb.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function signOut(): Promise<void> {
  const sb = requireSupabase();
  await sb.auth.signOut();
}

export async function getCurrentUserId(): Promise<string | null> {
  const sb = requireSupabase();
  const { data } = await sb.auth.getSession();
  return data.session?.user.id ?? null;
}

export async function getProfile(userId: string): Promise<UserRow | null> {
  const sb = requireSupabase();
  const { data, error } = await sb.from('users').select('*').eq('id', userId).maybeSingle();
  if (error || !data) return null;
  return data as UserRow;
}

export async function updateProfile(
  userId: string,
  patch: { full_name?: string; phone?: string }
): Promise<AuthResult> {
  const sb = requireSupabase();
  const { error } = await sb.from('users').update(patch).eq('id', userId);
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}
