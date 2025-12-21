import { Hono } from 'hono';
import app from './route';
import { InitEnv, Env } from './env';

InitEnv();

if (Env.DEV_MODE === '') {
  console.log('dev mode is undefined');
} else {
  console.log('dev mode is here');
}

export default app;
