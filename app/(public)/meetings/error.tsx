'use client';

import Link from 'next/link';
import { useEffect } from 'react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function MeetingsError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="space-y-4">
      <h1 className="text-2xl font-bold text-brand">Something went wrong</h1>
      <p>We could not complete your request. Please try again.</p>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="cursor-pointer rounded bg-brand px-4 py-2 font-medium text-white"
        >
          Try Again
        </button>
        <Link href="/meetings" className="text-brand underline">
          Back to all meetings
        </Link>
      </div>
    </div>
  );
}
