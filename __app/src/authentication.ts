import { Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';

// hardcode the secret for PoC app
const debugMode = true; // DO NOT RELEASE: change this into env var

const __secret: () => string = () => {
  if (debugMode) {
    return 'DO_NOT_PASS_THIS_OR_YOU_WILL_GET_FIRED';
  } else {
    // TODO: fetch db with proper logic
    return 'DO_NOT_PASS_THIS_OR_YOU_WILL_GET_FIRED';
  }
};

const __nonce: () => string = () => {
  if (debugMode) {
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
    challenge: __SignonChallenge
  }
}

const authentication = new Hono<Env>();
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
    } catch (e) {}
    return c.body('go away');
  }

  c.set('challenge', signonChallenge);
  await next();
});

authentication.use(challenger);

authentication.post('/signup', (c) => {
  // try pushing data
  // DO NOT RELEASE: well, this is a main feature so you can't even do anything without this
  const signonChallenge:__SignonChallenge = c.get('challenge') as __SignonChallenge;
  setCookie(
    c,
    'sid',
    btoa(
      `${signonChallenge.secret}:${signonChallenge.nonce}:${signonChallenge.timestamp}}`,
    ),
    {
      httpOnly: true,
      maxAge: 600, // 10 minutes in seconds
      sameSite: 'Lax',
    },
  );

  c.status(200);
  return c.body('signup success!');
});

authentication.post('/login', (c) => {
  // try logging in
  // DO NOT RELEASE: well, this is a main feature so you can't even do anything without this
  const signonChallenge:__SignonChallenge = c.get('challenge') as __SignonChallenge;
  setCookie(
    c,
    'sid',
    btoa(
      `${signonChallenge.secret}:${signonChallenge.nonce}:${signonChallenge.timestamp}}`,
    ),
    {
      httpOnly: true,
      maxAge: 600, // 10 minutes in seconds
      sameSite: 'Lax',
    },
  );

  c.status(200);
  return c.body('login success!');
});

export default authentication;
