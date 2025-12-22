import { Hono } from 'hono';
import authentication from './authentication';
import authenticated from './authenticated';
import Layout from './layout';

const app = new Hono();

app.get('/', (c) => {
  return c.notFound();
});

app.route('/auth', authentication);

app.route('/*', authenticated);

export default app;
