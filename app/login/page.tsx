'use client';

import { useActionState } from 'react';
import { login } from './actions';

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, undefined);

  return (
    <form action={action} className="mx-auto mt-16 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Bishopric Sign In</h1>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required className="rounded border p-2" />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" required className="rounded border p-2" />
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <button disabled={pending} className="rounded border p-2">
        {pending ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}