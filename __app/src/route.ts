import { Hono } from 'hono';
import authentication from './authentication';
import authenticated from './authenticated';

const app = new Hono();

app.get('/', (c) => {
  return c.notFound();
});

app.route('/auth', authentication);

app.route('/*', authenticated);

export default app;
