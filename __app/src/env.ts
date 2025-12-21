export type ProtoEnv = {
  readonly SUPABASE_URL: string;
  readonly SUPABASE_KEY: string;
  readonly DEV_MODE: string;
};

export let Env: ProtoEnv;

export function InitEnv() {
  const requiredKeys: (keyof ProtoEnv)[] = [
    'SUPABASE_URL',
    'SUPABASE_KEY',
    'DEV_MODE',
  ];

  const __temp: any = {};

  for (const key of requiredKeys) {
    const currentRegister = process.env[key];

    if (currentRegister === undefined || currentRegister === '') {
      console.warn(`[env]: missing register for ${key}`);
      __temp[key] = '';
    } else {
      __temp[key] = currentRegister;
    }
  }

  Env = Object.freeze(__temp as ProtoEnv);
}
