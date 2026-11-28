import { connection } from 'next/server';
import MeetingCard from '@/components/MeetingCard';
import { getMeetings } from '@/lib/meetings-db';

export default async function MeetingsPage() {
  await connection();
  const meetings = await getMeetings();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-brand">All Meetings</h1>
      <ul className="grid gap-4 sm:grid-cols-2">
        {meetings.map((meeting) => (
          <li key={meeting.id}>
            <MeetingCard meeting={meeting} />
          </li>
        ))}
      </ul>
    </div>
  );
}