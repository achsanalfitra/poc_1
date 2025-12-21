import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Env } from './env';
import { createMiddleware } from 'hono/factory';

const __errorMessage = '[supabase]: supabase uninitialized';
const __missingDependencyMesssage = '[supabase]: supabase cannot be initialized';

let __instance: SupabaseClient;
let __instanceResolver: (client: SupabaseClient) => void;
let __instanceReject: (e: any) => void;
let __instancePromise: Promise<SupabaseClient> = new Promise(
  (resolve, reject) => {
    __instanceResolver = resolve;
    __instanceReject = reject;
  },
);
let __dependency = 0;

export function InitSupabase() {
  const __url = Env.SUPABASE_URL;
  const __key = Env.SUPABASE_KEY;
  if (__url === '' || __key === '') {
    __instanceReject(__missingDependencyMesssage);
    __dependency = 1;
    return;
  }

  try {
    __instance = createClient(__url, __key);
    __instanceResolver(__instance);
  } catch (e) {
    __dependency = 1;
    __instanceReject(__errorMessage + `: ${e}`);
  }
}

export const useSupabase = createMiddleware(async (c, next) => {
  if (__dependency === 1) {
    return c.text(__errorMessage);
  }

  await next();
});

export const SupabaseUnchecked = async () => {
  return await __instancePromise;
};

export const Supabase = async () => {
  if (__dependency === 1) {
    console.warn(__errorMessage);
    return undefined;
  }
  return await __instancePromise;
};
