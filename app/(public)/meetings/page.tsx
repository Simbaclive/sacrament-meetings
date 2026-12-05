import Link from 'next/link';
import { Suspense } from 'react';
import MeetingCard from '@/components/MeetingCard';
import Pagination from '@/components/Pagination';
import Search from '@/components/Search';
import { searchMeetings } from '@/lib/meetings-db';

interface PageProps {
  searchParams: Promise<{ query?: string; page?: string }>;
}

export default async function MeetingsPage({ searchParams }: PageProps) {
  const { query = '', page = '1' } = await searchParams;
  const result = await searchMeetings(query, Number(page) || 1);

  

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand">All Meetings</h1>
        <Link
          href="/meetings/new"
          className="rounded bg-brand px-4 py-2 text-sm font-medium text-white"
        >
          Add meeting
        </Link>
      </div>
      <Suspense>
        <Search />
      </Suspense>
      {result.meetings.length === 0 ? (
        <p role="status">No meetings found.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {result.meetings.map((meeting) => (
            <li key={meeting.id}>
              <MeetingCard meeting={meeting} />
            </li>
          ))}
        </ul>
      )}
      <Pagination query={query} page={result.page} totalPages={result.totalPages} />
    </div>
  );

  
}

export const metadata = {
  title: 'Meetings',
  description: 'View and manage the sacrament meeting schedule.',
};