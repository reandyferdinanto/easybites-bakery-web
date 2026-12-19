'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';

import { Modal } from '@/components/ui/modal';

type RecipeKeyDialogProps = {
  title: string;
  message: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  error: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (key: string) => void;
};

/** Asks for the admin login key again before editing or deleting a recipe. */
export function RecipeKeyDialog({
  title,
  message,
  confirmLabel,
  danger = false,
  error,
  busy,
  onCancel,
  onConfirm
}: RecipeKeyDialogProps) {
  const [key, setKey] = useState('');
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const titleId = `recipe-key-title-${id}`;
  const inputId = `recipe-key-input-${id}`;
  const hintId = `recipe-key-hint-${id}`;
  const errorId = `recipe-key-error-${id}`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    onConfirm(key);
  }

  return (
    <Modal
      open
      onClose={onCancel}
      labelId={titleId}
      className="recipe-key-dialog"
      dismissible={!busy}
    >
      <form className="dlg" onSubmit={handleSubmit}>
        <div className="dlg-head">
          <p className="eyebrow">Konfirmasi</p>
          <h2 id={titleId}>{title}</h2>
        </div>
        <div className="dlg-body">
          <p>{message}</p>
          <div className="field recipe-key-field">
            <label htmlFor={inputId}>Kunci admin</label>
            <input
              className="input"
              type="password"
              id={inputId}
              name="key"
              required
              autoComplete="current-password"
              autoFocus
              disabled={busy}
              value={key}
              onChange={(event) => setKey(event.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${hintId} ${errorId}` : hintId}
            />
            <small id={hintId}>Sama dengan kunci yang dipakai saat masuk ke admin.</small>
          </div>
          <p className="error" role="alert" id={errorId}>
            {error}
          </p>
        </div>
        <div className="dlg-foot">
          <button type="button" className="plain" onClick={onCancel} disabled={busy}>
            Batal
          </button>
          <button
            type="submit"
            className={danger ? 'button danger-btn' : 'button cherry'}
            disabled={busy}
            aria-busy={busy || undefined}
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
