'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import * as db from './meetings-db';

export interface State {
  message?: string;
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
}

const text = (label: string) =>
  z.string().trim().min(1, `${label} is required.`);

const hymnNumber = (label: string) =>
  z.coerce
    .number({ error: `${label} must be a number.` })
    .int(`${label} must be a whole number.`)
    .positive(`${label} must be greater than 0.`);

// Turns a textarea into a list with one item per non-empty line.
const lines = z.string().transform((value) =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
);

// Each speaker line looks like: Name | Topic | speaker
const speakers = lines.transform((items, ctx) =>
  items.map((line) => {
    const [name = '', topic = '', type = 'speaker'] = line
      .split('|')
      .map((part) => part.trim());
    if (!name || !topic || (type !== 'speaker' && type !== 'musical-number')) {
      ctx.addIssue({
        code: 'custom',
        message: `Check this line: "${line}". Use Name | Topic | speaker or musical-number.`,
      });
    }
    return { name, topic, type: type as 'speaker' | 'musical-number' };
  })
);

const MeetingFormSchema = z.object({
  date: z.iso.date('Enter a valid date.'),
  meetingType: z.enum(['regular', 'testimony', 'stake', 'general'], {
    error: 'Select a meeting type.',
  }),
  presiding: text('Presiding'),
  conducting: text('Conducting'),
  announcements: lines,
  openingHymnNumber: hymnNumber('Opening hymn number'),
  openingHymnTitle: text('Opening hymn title'),
  openingPrayer: text('Opening prayer'),
  wardBusiness: lines,
  stakeBusiness: z.string().transform((value) => value === 'on'),
  sacramentHymnNumber: hymnNumber('Sacrament hymn number'),
  sacramentHymnTitle: text('Sacrament hymn title'),
  speakers,
  closingHymnNumber: hymnNumber('Closing hymn number'),
  closingHymnTitle: text('Closing hymn title'),
  closingPrayer: text('Closing prayer'),
});

function validate(formData: FormData) {
  const values: Record<string, string> = {};
  for (const key of Object.keys(MeetingFormSchema.shape)) {
    values[key] = String(formData.get(key) ?? '');
  }

  const result = MeetingFormSchema.safeParse(values);
  if (!result.success) {
    const state: State = {
      message: 'Please fix the errors below.',
      errors: z.flattenError(result.error).fieldErrors,
      values,
    };
    return { state };
  }

  const data = result.data;
  const meeting: db.MeetingInput = {
    date: data.date,
    meetingType: data.meetingType,
    presiding: data.presiding,
    conducting: data.conducting,
    announcements: data.announcements,
    openingHymn: { number: data.openingHymnNumber, title: data.openingHymnTitle },
    openingPrayer: data.openingPrayer,
    wardBusiness: data.wardBusiness.map((description) => ({ description })),
    stakeBusiness: data.stakeBusiness,
    sacramentHymn: { number: data.sacramentHymnNumber, title: data.sacramentHymnTitle },
    speakers: data.speakers,
    closingHymn: { number: data.closingHymnNumber, title: data.closingHymnTitle },
    closingPrayer: data.closingPrayer,
  };
  return { meeting };
}

export async function createMeeting(
  _prevState: State,
  formData: FormData
): Promise<State> {
  const { state, meeting } = validate(formData);
  if (!meeting) return state;

  try {
    await db.addMeeting(meeting);
  } catch (error) {
    console.error('createMeeting failed:', error);
    throw new Error('We could not create the meeting. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function updateMeeting(
  id: number,
  _prevState: State,
  formData: FormData
): Promise<State> {
  const { state, meeting } = validate(formData);
  if (!meeting) return state;

  try {
    const updated = await db.updateMeeting(id, meeting);
    if (!updated) throw new Error(`Meeting ${id} was not found`);
  } catch (error) {
    console.error('updateMeeting failed:', error);
    throw new Error('We could not update the meeting. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function deleteMeeting(formData: FormData): Promise<void> {
  const id = Number(formData.get('id'));

  try {
    if (!Number.isInteger(id) || id < 1) throw new Error('Invalid meeting id');
    await db.deleteMeeting(id);
  } catch (error) {
    console.error('deleteMeeting failed:', error);
    throw new Error('We could not delete the meeting. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}
