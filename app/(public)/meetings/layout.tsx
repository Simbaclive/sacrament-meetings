import Link from 'next/link';
import { auth, signOut } from '../../../auth';

export default async function MeetingsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();

  return (
    <div className="space-y-4">
      <nav
        aria-label="Meetings section"
        className="flex flex-wrap gap-4 border-b border-border pb-3 text-sm print:hidden"
      >
        <Link href="/meetings" className="font-medium text-brand underline">
          All meetings
        </Link>
        <Link
          href="/meetings/current"
          className="font-medium text-brand underline"
        >
          This Sunday&apos;s program
        </Link>
        {session?.user ? (
          <form
            action={async () => {
              'use server';
              await signOut({ redirectTo: '/login' });
            }}
            className="ml-auto"
          >
            <button type="submit" className="font-medium text-brand underline">
              Sign out
            </button>
          </form>
        ) : (
          <Link href="/login" className="ml-auto font-medium text-brand underline">
            Sign in
          </Link>
        )}
      </nav>
      {children}
    </div>
  );
}