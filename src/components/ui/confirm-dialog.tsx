'use client';

import type { ReactNode } from 'react';

import { Modal } from '@/components/ui/modal';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  error: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  error,
  busy,
  onCancel,
  onConfirm
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      labelId="confirm-title"
      dismissible={!busy}
      focusDialog
    >
      <div className="dlg">
        <div className="dlg-head">
          <p className="eyebrow">Konfirmasi</p>
          <h2 id="confirm-title">{title}</h2>
        </div>
        <div className="dlg-body" tabIndex={-1}>
          <p>{message}</p>
          <p className="error" role="alert">
            {error}
          </p>
        </div>
        <div className="dlg-foot">
          <button type="button" className="plain" onClick={onCancel} disabled={busy}>
            Batal
          </button>
          <button
            type="button"
            className="button danger-btn"
            onClick={onConfirm}
            disabled={busy}
            aria-busy={busy || undefined}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
