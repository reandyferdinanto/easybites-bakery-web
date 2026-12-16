'use client';

import { useState, type FormEvent } from 'react';

import { ClientApiError } from '@/lib/client/api';

type EditorSubmitOptions = {
  onSaved: (message: string) => void;
  onUnauthorized: () => void;
};

/**
 * Shared in-flight + error state for the three content editors. Validation
 * errors thrown inside `action` are shown next to the form; a 401 closes the
 * editor and refreshes the server-rendered admin (which shows the login form).
 */
export function useEditorSubmit({ onSaved, onUnauthorized }: EditorSubmitOptions) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(
    event: FormEvent<HTMLFormElement>,
    action: (data: FormData) => Promise<string>
  ) {
    event.preventDefault();
    if (saving) return;

    const data = new FormData(event.currentTarget);
    setSaving(true);
    setError('');
    try {
      onSaved(await action(data));
    } catch (caught) {
      if (caught instanceof ClientApiError && caught.status === 401) {
        onUnauthorized();
        return;
      }
      setError(caught instanceof Error ? caught.message : 'Perubahan gagal disimpan.');
    } finally {
      setSaving(false);
    }
  }

  return { saving, error, submit };
}

export function formText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value.trim() : '';
}
