import { Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';

import { Env } from './env';
import { SupabaseUnchecked, useSupabase } from './supabase';
import { StatusCode } from 'hono/utils/http-status';
import { SignonForm, SignonModeEnum } from './authentication.view';

// unpack the env for cache contiguousness/locality
let __devMode = 0;

export function InitAuthentication() {
  // match dev mode
  switch (Env.DEV_MODE) {
    case 'debug':
      __devMode = 0;
      break;
    case 'dev':
      __devMode = 1;
      break;
    case 'prod':
      __devMode = 2;
      break;
    case 'release':
      __devMode = 3;
      break;
    default:
      __devMode = 0;
  }
}

const __secret: () => string = () => {
  if (__devMode <= 1) {
    return 'DO_NOT_PASS_THIS_OR_YOU_WILL_GET_FIRED';
  } else {
    // TODO: fetch db with proper logic
    return 'DO_NOT_PASS_THIS_OR_YOU_WILL_GET_FIRED';
  }
};

const __nonce: () => string = () => {
  if (__devMode <= 1) {
    return 'DO_NOT_PASS_THIS_OR_YOU_WILL_GET_FIRED';
  } else {
    // TODO: fetch db with proper logic
    return 'DO_NOT_PASS_THIS_OR_YOU_WILL_GET_FIRED';
  }
};

type __SignonChallenge = {
  // the real client can verify the hash, so any replay attack is useless
  // note that up to this point, there is no rate limit yet.
  // for real rate limiting on signup, just use captcha or similar things
  secret: string;
  nonce: string;
  timestamp: string;
};

type __SignonData = {
  username: string;
  password: string;
};

type Env = {
  Variables: {
    challenge: __SignonChallenge;
  };
};

const authentication = new Hono<Env>();

// middlewares
const challenger = createMiddleware(async (c, next) => {
  const sessionId = getCookie(c, 'session_id') || '';

  const signonChallenge: __SignonChallenge = {
    secret: '',
    nonce: '',
    timestamp: '',
  };

  let errorCode = 0;
  if (sessionId == '') {
    signonChallenge.nonce = __nonce();
    signonChallenge.secret = __secret();

    // for simplicity, we don't return here just add the correct timestamp on the first try
    signonChallenge.timestamp = Date.now().toString();
  } else {
    try {
      const reverseHash = atob(sessionId);
      const hashElement = reverseHash.split(':');

      // type safe
      signonChallenge.secret = hashElement[0];
      signonChallenge.nonce = hashElement[1];
      signonChallenge.timestamp = hashElement[2];

      if (
        signonChallenge.secret !== __secret() ||
        signonChallenge.nonce !== __nonce()
      ) {
        errorCode = 1;
      } else {
        if (Date.now() - parseInt(signonChallenge.timestamp) > 600000) {
          errorCode = 1;
        }
      }
    } catch (e) {
      errorCode = 1;
    }
  }

  if (errorCode != 0) {
    c.status(401);
    try {
      deleteCookie(c, 'sid', {
        path: '/',
        secure: true,
        sameSite: 'Lax',
      });
    } catch (e) { }
    return c.body('go away');
  }

  c.set('challenge', signonChallenge);
  await next();
});

authentication.use(useSupabase);
authentication.use(challenger);

authentication.get('/signup', (c) => {
  return c.html(<SignonForm mode={SignonModeEnum.signup} />);
});
authentication.get('/login', (c) => {
  return c.html(<SignonForm mode={SignonModeEnum.login} />);
});

authentication.post('/signup', async (c) => {
  let dbError = 0;

  try {
    const db = await SupabaseUnchecked();
    const body = await c.req.parseBody();
    const { data, error } = await db.auth.signUp({
      email: body.email as string,
      password: body.password as string,
    });

    if (error) throw error;
  } catch (e) {
    dbError = 1;
  }

  const signonChallenge: __SignonChallenge = c.get(
    'challenge',
  ) as __SignonChallenge;
  setCookie(
    c,
    'sid',
    btoa(
      `${signonChallenge.secret}:${signonChallenge.nonce}:${signonChallenge.timestamp}`,
    ),
    {
      httpOnly: true,
      maxAge: 600, // 10 minutes in seconds
      sameSite: 'Lax',
    },
  );

  let status: StatusCode = dbError === 1 ? 500 : 200;
  let body = dbError === 1 ? 'signup failed' : 'signup success';

  c.status(status);
  return c.body(body);
});

authentication.post('/login', async (c) => {
  let dbError = 0;

  try {
    const db = await SupabaseUnchecked();

    const body = await c.req.parseBody();
    const { data, error } = await db.auth.signInWithPassword({
      email: body.email as string,
      password: body.password as string,
    });

    if (error) throw error;
  } catch (e) {
    dbError = 1;
  }

  const signonChallenge: __SignonChallenge = c.get(
    'challenge',
  ) as __SignonChallenge;
  setCookie(
    c,
    'sid',
    btoa(
      `${signonChallenge.secret}:${signonChallenge.nonce}:${signonChallenge.timestamp}`,
    ),
    {
      httpOnly: true,
      maxAge: 600, // 10 minutes in seconds
      sameSite: 'Lax',
    },
  );

  let status: StatusCode = dbError === 1 ? 500 : 200;
  let body = dbError === 1 ? 'login failed' : 'login success';

  c.status(status);
  return c.body(body);
});

export default authentication;
