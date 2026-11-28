import Link from 'next/link';

export default function MeetingNotFound() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-brand">Meeting not found</h1>
      <p>We could not find the meeting you wanted to edit.</p>
      <Link href="/meetings" className="text-brand underline">
        Back to all meetings
      </Link>
    </div>
  );
}
