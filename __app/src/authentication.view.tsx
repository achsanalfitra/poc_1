import Layout from './layout';

export enum SignonModeEnum {
  login = 'login',
  signup = 'signup'
};

export const SignonForm = (props: { mode: SignonModeEnum }) => {
  const isSignin = props.mode === SignonModeEnum.login;
  const label = isSignin
    ? 'Need an account? Sign up'
    : 'Already have an account? Sign in';
  const switchUrl = isSignin ? '/auth/signup' : '/auth/login';
  const dstUrl = isSignin ? 'login' : 'signup';

  return (
    <Layout>
      <div
        class="mx-auto flex flex-col justify-center items-center bg-zinc-200"
        style={{
          height: '70vh',
          width: '30vw',
          minWidth: '300px',
          maxWidth: '100%',
          borderRadius: '1rem',
          marginTop: '16vh',
        }}
      >
        <form
          method="post"
          action={dstUrl}
          class="flex flex-col gap-6 w-full px-8 py-10"
          style={{ maxWidth: '80%' }}
        >
          <h2 class="text-2xl font-bold mb-2 text-center">
            {isSignin ? 'Sign In' : 'Sign Up'}
          </h2>
          <div class="flex flex-col mb-4">
            <label htmlFor="email" class="mb-2 font-semibold text-lg">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              placeholder="Enter your email"
              class="p-4 text-lg rounded border border-gray-300 focus:outline-none focus:ring-4 focus:ring-indigo-400"
            />
          </div>
          <div class="flex flex-col mb-4">
            <label htmlFor="password" class="mb-2 font-semibold text-lg">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              class="p-4 text-lg rounded border border-gray-300 focus:outline-none focus:ring-4 focus:ring-indigo-400"
            />
          </div>
          <button
            type="submit"
            class="mt-6 p-4 text-lg rounded bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors"
          >
            {isSignin ? 'Sign In' : 'Sign Up'}
          </button>
          <a
            href={switchUrl}
            class="mt-2 p-2 text-base rounded border border-indigo-400 bg-zinc-100 text-indigo-700 hover:bg-indigo-100 transition-colors text-center"
            style={{ display: 'block' }}
          >
            {label}
          </a>
        </form>
      </div>
    </Layout>
  );
};
