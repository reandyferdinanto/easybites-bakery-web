'use client';

import { useEffect, useRef, type FormEventHandler, type ReactNode } from 'react';

import { Modal } from '@/components/ui/modal';

type EditorDialogProps = {
  eyebrow: string;
  title: string;
  error: string;
  saving: boolean;
  saveLabel: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onClose: () => void;
  dialogClassName?: string;
  children: ReactNode;
};

/** Shared dialog chrome for every editor. */
export function EditorDialog({
  eyebrow,
  title,
  error,
  saving,
  saveLabel,
  onSubmit,
  onClose,
  dialogClassName,
  children
}: EditorDialogProps) {
  const bodyRef = useRef<HTMLDivElement>(null);

  // When a save fails, bring the pinned error banner back into view even if
  // the owner had scrolled to the footer to press the save button.
  useEffect(() => {
    if (error) bodyRef.current?.scrollTo({ top: 0 });
  }, [error]);

  return (
    <Modal
      open
      onClose={onClose}
      labelId="form-title"
      dismissible={!saving}
      focusDialog
      className={dialogClassName}
    >
      <form className="dlg" onSubmit={onSubmit}>
        <div className="dlg-head">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id="form-title">{title}</h2>
        </div>
        <div className="dlg-body" ref={bodyRef} tabIndex={-1}>
          <p role="alert" className="error dlg-error">
            {error}
          </p>
          {children}
        </div>
        <div className="dlg-foot">
          <button type="button" className="plain" onClick={onClose} disabled={saving}>
            Batal
          </button>
          <button
            type="submit"
            className="button cherry"
            disabled={saving}
            aria-busy={saving || undefined}
          >
            {saveLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
