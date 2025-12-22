import { Hono } from 'hono';
import app from './route';
import { InitEnv, Env } from './env';
import { InitAuthentication } from './authentication';
import { InitSupabase } from './supabase';

InitEnv();
InitSupabase();
InitAuthentication();

export default app;
