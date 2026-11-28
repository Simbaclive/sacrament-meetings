import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { getMeetings } from '@/lib/meetings-db';

function mostRecentSunday(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  return d.toISOString().slice(0, 10);
}

export default async function CurrentMeetingPage() {
  await connection();
  const sunday = mostRecentSunday();
  const meetings = await getMeetings(sunday);

  if (meetings.length > 0) {
    redirect(`/meetings/${meetings[0].id}`);
  }
  redirect('/meetings');
}