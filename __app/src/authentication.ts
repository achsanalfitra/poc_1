import { Hono } from 'hono';

const authentication = new Hono();

authentication.post('/signup', (c)=> {return c.text("todo: implement signup logic")})
authentication.post('/login', (c)=> {return c.text("todo: implement login logic")})

export default authentication;
