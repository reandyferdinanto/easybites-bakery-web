'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Icon } from '@/components/ui/icon';
import { apiRequest, ClientApiError } from '@/lib/client/api';
import type { RevisionedRecipe } from '@/lib/recipes/types';
import { FloatingCalculator } from './floating-calculator';
import { RecipeDetail } from './recipe-detail';
import { RecipeEditor } from './recipe-editor';

export function RecipeBook({ initialRecipes }: { initialRecipes: RevisionedRecipe[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(initialRecipes[0]?.id ?? null);
  const [feedback, setFeedback] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<RevisionedRecipe | null>(null);
  const [deleting, setDeleting] = useState<RevisionedRecipe | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [removing, setRemoving] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const focusListAfterRefresh = useRef(false);

  const selected =
    initialRecipes.find((recipe) => recipe.id === selectedId) ?? initialRecipes[0] ?? null;

  // The delete button that opened the confirmation may disappear together
  // with the removed recipe, so hand focus to the surviving active chip once
  // the refreshed list arrives.
  useEffect(() => {
    if (!focusListAfterRefresh.current) return;
    focusListAfterRefresh.current = false;
    const target =
      listRef.current?.querySelector<HTMLButtonElement>('button[aria-current="true"]') ??
      document.querySelector<HTMLButtonElement>('.book-head .button');
    target?.focus();
  }, [initialRecipes]);

  function openNew() {
    setEditing(null);
    setEditorOpen(true);
  }

  function openEdit() {
    if (!selected) return;
    setEditing(selected);
    setEditorOpen(true);
  }

  function closeEditor() {
    setEditorOpen(false);
    setEditing(null);
  }

  function handleSaved(id: string) {
    setEditorOpen(false);
    setEditing(null);
    setSelectedId(id);
    setFeedback('Resep tersimpan.');
    router.refresh();
  }

  function handleConflict(message: string) {
    setEditorOpen(false);
    setEditing(null);
    setFeedback(message);
    router.refresh();
  }

  function handleUnauthorized() {
    setEditorOpen(false);
    setEditing(null);
    setDeleting(null);
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleting || removing) return;

    setRemoving(true);
    setDeleteError('');
    try {
      await apiRequest(`/api/admin/recipes/${encodeURIComponent(deleting.id)}`, 'DELETE', {
        rev: deleting.rev
      });
      setDeleting(null);
      setFeedback('Resep dihapus.');
      focusListAfterRefresh.current = true;
      router.refresh();
    } catch (caught) {
      if (caught instanceof ClientApiError && caught.status === 401) {
        handleUnauthorized();
        return;
      }
      if (caught instanceof ClientApiError && (caught.status === 409 || caught.status === 404)) {
        setDeleting(null);
        setFeedback(caught.message);
        router.refresh();
        return;
      }
      setDeleteError(caught instanceof Error ? caught.message : 'Resep gagal dihapus.');
    } finally {
      setRemoving(false);
    }
  }

  return (
    <>
      <div className="book-head">
        <div className="book-head-copy">
          <h1>Buku resep</h1>
          <p className="plead">Resep dasar dan takaran untuk setiap adonan.</p>
        </div>
        <button type="button" className="button cherry" onClick={openNew}>
          Tambah resep
        </button>
      </div>

      <p className="feedback" role="status" aria-live="polite">
        {feedback}
      </p>

      {initialRecipes.length ? (
        <div className="recipe-book-grid">
          <nav className="widget recipe-list" aria-label="Daftar resep">
            <div className="widget-head">
              <span className="widget-icon">
                <Icon name="book" />
              </span>
              <h2 className="widget-title">Daftar resep</h2>
              <span className="widget-meta">{initialRecipes.length} resep</span>
            </div>
            <div className="recipe-list-items" ref={listRef}>
              {initialRecipes.map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  aria-current={recipe.id === selected?.id ? 'true' : undefined}
                  onClick={() => setSelectedId(recipe.id)}
                >
                  {recipe.name}
                </button>
              ))}
            </div>
          </nav>

          {selected && (
            <RecipeDetail
              key={selected.id}
              recipe={selected}
              onEdit={openEdit}
              onDelete={() => {
                setDeleteError('');
                setDeleting(selected);
              }}
            />
          )}
        </div>
      ) : (
        <div className="blank">
          <span className="blank-disc">
            <Icon name="book" />
          </span>
          <h2>Belum ada resep</h2>
          <p>
            Tambahkan resep pertama dengan takaran bahan untuk satu adonan dasar, lalu kalibrasi
            jumlahnya di kalkulator.
          </p>
          <button type="button" className="button cherry" onClick={openNew}>
            Tambah resep pertama
          </button>
        </div>
      )}

      {editorOpen && (
        <RecipeEditor
          recipe={editing}
          onClose={closeEditor}
          onSaved={handleSaved}
          onConflict={handleConflict}
          onUnauthorized={handleUnauthorized}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus resep?"
        message={deleting ? `Hapus “${deleting.name}” dari buku resep?` : ''}
        confirmLabel="Hapus resep"
        error={deleteError}
        busy={removing}
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />

      <FloatingCalculator />
    </>
  );
}
