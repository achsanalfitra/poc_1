import { Hono } from 'hono';
import authentication from './authentication';
import authenticated from './authenticated';
import Layout from './layout';
import { logicBusiness } from './logic.business';

const app = new Hono();

app.get('/', (c) => {
  return c.notFound();
});



app.route('/auth', authentication);

app.route('/logic', logicBusiness);

app.route('/*', authenticated);

export default app;
