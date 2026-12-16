'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  labelId?: string;
  className?: string;
  /** Set false while a save is in flight to block Esc and backdrop dismissal. */
  dismissible?: boolean;
  /**
   * Keep focus on the dialog frame instead of the first field. Editors use
   * this so a phone keyboard does not pop up the moment a form opens, while
   * Tab still moves straight into the first control.
   */
  focusDialog?: boolean;
  children: ReactNode;
};

/**
 * Thin React wrapper around the native <dialog> element: focus trapping,
 * Esc handling and the backdrop are provided by the browser.
 */
export function Modal({
  open,
  onClose,
  labelId,
  className,
  dismissible = true,
  focusDialog = false,
  children
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const dismissibleRef = useRef(dismissible);
  onCloseRef.current = onClose;
  dismissibleRef.current = dismissible;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      if (focusDialog) dialog.focus({ preventScroll: true });
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, focusDialog]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onCloseRef.current();
    const handleCancel = (event: Event) => {
      if (!dismissibleRef.current) event.preventDefault();
    };
    const handleBackdrop = (event: MouseEvent) => {
      if (event.target === dialog && dismissibleRef.current) dialog.close();
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleBackdrop);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleBackdrop);
    };
  }, []);

  // Editors are unmounted directly after a save/cancel instead of being kept
  // mounted, so the browser cannot restore focus for us. Hand it back to the
  // button that opened the dialog.
  useEffect(() => {
    return () => {
      const opener = openerRef.current;
      if (!opener) return;
      requestAnimationFrame(() => {
        if (document.querySelector('dialog[open]')) return;
        if (document.contains(opener)) opener.focus({ preventScroll: true });
      });
    };
  }, []);

  return (
    <dialog ref={dialogRef} className={className} aria-labelledby={labelId} tabIndex={-1}>
      {children}
    </dialog>
  );
}
