import { neon } from '@neondatabase/serverless';
import type {
  Hymn,
  MeetingType,
  SacramentMeeting,
  SpeakerItem,
  WardBusinessItem,
} from './types';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set');
}
const sql = neon(databaseUrl);

export const MEETINGS_PER_PAGE = 5;

interface MeetingRow {
  id: number;
  date_text: string;
  meeting_type: MeetingType;
  presiding: string;
  conducting: string;
  announcements: string[] | null;
  opening_hymn: Hymn;
  opening_prayer: string;
  ward_business: WardBusinessItem[] | null;
  stake_business: boolean;
  sacrament_hymn: Hymn;
  speakers: SpeakerItem[] | null;
  closing_hymn: Hymn;
  closing_prayer: string;
}

export interface MeetingsPage {
  meetings: SacramentMeeting[];
  totalCount: number;
  totalPages: number;
  page: number;
}

function mapRow(row: MeetingRow): SacramentMeeting {
  return {
    id: row.id,
    date: row.date_text,
    meetingType: row.meeting_type,
    presiding: row.presiding,
    conducting: row.conducting,
    announcements: row.announcements ?? [],
    openingHymn: row.opening_hymn,
    openingPrayer: row.opening_prayer,
    wardBusiness: row.ward_business ?? [],
    stakeBusiness: row.stake_business,
    sacramentHymn: row.sacrament_hymn,
    speakers: row.speakers ?? [],
    closingHymn: row.closing_hymn,
    closingPrayer: row.closing_prayer,
  };
}

export async function getMeetings(date?: string): Promise<SacramentMeeting[]> {
  if (date !== undefined) {
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));
    if (!valid) return [];
    const rows = await sql`
      SELECT *, to_char(date, 'YYYY-MM-DD') AS date_text
      FROM meetings
      WHERE date = ${date}::date
      ORDER BY date DESC`;
    return (rows as MeetingRow[]).map(mapRow);
  }
  const rows = await sql`
    SELECT *, to_char(date, 'YYYY-MM-DD') AS date_text
    FROM meetings
    ORDER BY date DESC`;
  return (rows as MeetingRow[]).map(mapRow);
}

export async function getMeetingById(
  id: number
): Promise<SacramentMeeting | undefined> {
  const rows = await sql`
    SELECT *, to_char(date, 'YYYY-MM-DD') AS date_text
    FROM meetings
    WHERE id = ${id}`;
  const row = (rows as MeetingRow[])[0];
  return row ? mapRow(row) : undefined;
}

export async function searchMeetings(
  query: string,
  page: number
): Promise<MeetingsPage> {
  const escaped = query.replace(/[\\%_]/g, '\\$&');
  const pattern = `%${escaped}%`;

  const countRows = await sql`
    SELECT COUNT(*)::int AS count
    FROM meetings
    WHERE presiding ILIKE ${pattern}
       OR conducting ILIKE ${pattern}
       OR meeting_type ILIKE ${pattern}
       OR EXISTS (
         SELECT 1 FROM jsonb_array_elements(speakers) AS s
         WHERE s->>'name' ILIKE ${pattern}
       )`;
  const totalCount = Number(countRows[0]?.count ?? 0);
  const totalPages = Math.max(1, Math.ceil(totalCount / MEETINGS_PER_PAGE));
  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const offset = (currentPage - 1) * MEETINGS_PER_PAGE;

  const rows = await sql`
    SELECT *, to_char(date, 'YYYY-MM-DD') AS date_text
    FROM meetings
    WHERE presiding ILIKE ${pattern}
       OR conducting ILIKE ${pattern}
       OR meeting_type ILIKE ${pattern}
       OR EXISTS (
         SELECT 1 FROM jsonb_array_elements(speakers) AS s
         WHERE s->>'name' ILIKE ${pattern}
       )
    ORDER BY date DESC
    LIMIT ${MEETINGS_PER_PAGE} OFFSET ${offset}`;

  return {
    meetings: (rows as MeetingRow[]).map(mapRow),
    totalCount,
    totalPages,
    page: currentPage,
  };
}

/* Mutation stubs: implemented in Week 04 */
/* eslint-disable @typescript-eslint/no-unused-vars */
export async function addMeeting(
  _meeting: Omit<SacramentMeeting, 'id'>
): Promise<SacramentMeeting> {
  throw new Error('addMeeting is not implemented until Week 04');
}

export async function updateMeeting(
  _id: number,
  _meeting: Partial<Omit<SacramentMeeting, 'id'>>
): Promise<SacramentMeeting | undefined> {
  throw new Error('updateMeeting is not implemented until Week 04');
}

export async function deleteMeeting(_id: number): Promise<boolean> {
  throw new Error('deleteMeeting is not implemented until Week 04');
}
/* eslint-enable @typescript-eslint/no-unused-vars */