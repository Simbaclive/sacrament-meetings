'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import type { State } from '@/lib/actions';
import { meetingTypeLabels } from '@/lib/format';

interface MeetingFormProps {
  action: (prevState: State, formData: FormData) => Promise<State>;
  defaultValues?: Record<string, string>;
  submitLabel: string;
}

const inputClass = 'w-full rounded border border-gray-500 bg-white px-3 py-2';

export default function MeetingForm({
  action,
  defaultValues = {},
  submitLabel,
}: MeetingFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});
  const values = state.values ?? defaultValues;

  const errorBox = (name: string) => (
    <div id={`${name}-error`} aria-live="polite" className="text-sm text-red-700">
      {state.errors?.[name]?.map((error) => <p key={error}>{error}</p>)}
    </div>
  );

  const fieldProps = (name: string) => ({
    id: name,
    name,
    defaultValue: values[name] ?? '',
    'aria-describedby': `${name}-error`,
    'aria-invalid': state.errors?.[name] ? true : undefined,
    className: inputClass,
  });

  const input = (name: string, label: string, type = 'text') => (
    <div>
      <label htmlFor={name} className="mb-1 block font-medium">
        {label}
      </label>
      <input type={type} {...fieldProps(name)} />
      {errorBox(name)}
    </div>
  );

  const textarea = (name: string, label: string) => (
    <div>
      <label htmlFor={name} className="mb-1 block font-medium">
        {label}
      </label>
      <textarea rows={3} {...fieldProps(name)} />
      {errorBox(name)}
    </div>
  );

  return (
    // The key re-applies the submitted values after React resets the form.
    <form
      key={JSON.stringify(state.values)}
      action={formAction}
      noValidate
      className="space-y-4"
    >
      <p aria-live="polite" className="font-medium text-red-700">
        {state.message}
      </p>

      {input('date', 'Date', 'date')}

      <div>
        <label htmlFor="meetingType" className="mb-1 block font-medium">
          Meeting type
        </label>
        <select {...fieldProps('meetingType')}>
          <option value="">Select a type</option>
          {Object.entries(meetingTypeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {errorBox('meetingType')}
      </div>

      {input('presiding', 'Presiding')}
      {input('conducting', 'Conducting')}
      {textarea('announcements', 'Announcements (one per line)')}
      {input('openingHymnNumber', 'Opening hymn number', 'number')}
      {input('openingHymnTitle', 'Opening hymn title')}
      {input('openingPrayer', 'Opening prayer')}
      {textarea('wardBusiness', 'Ward business (one item per line)')}

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="stakeBusiness"
          name="stakeBusiness"
          defaultChecked={values.stakeBusiness === 'on'}
          aria-describedby="stakeBusiness-error"
        />
        <label htmlFor="stakeBusiness" className="font-medium">
          Stake business
        </label>
        {errorBox('stakeBusiness')}
      </div>

      {input('sacramentHymnNumber', 'Sacrament hymn number', 'number')}
      {input('sacramentHymnTitle', 'Sacrament hymn title')}
      {textarea('speakers', 'Speakers (one per line: Name | Topic | speaker or musical-number)')}
      {input('closingHymnNumber', 'Closing hymn number', 'number')}
      {input('closingHymnTitle', 'Closing hymn title')}
      {input('closingPrayer', 'Closing prayer')}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="cursor-pointer rounded bg-brand px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {isPending ? 'Saving…' : submitLabel}
        </button>
        <Link href="/meetings" className="text-brand underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
