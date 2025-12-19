import { Hono } from 'hono';

const authenticated = new Hono();

authenticated.get('/dashboard', (c)=> {return c.text("todo: implement dashboard logic")})
authenticated.get('/profile', (c)=> {return c.text("todo: implement profile logic")})

export default authenticated;
