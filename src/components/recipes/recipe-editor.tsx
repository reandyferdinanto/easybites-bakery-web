'use client';

import { useRef, useState, type FormEvent } from 'react';

import { EditorDialog } from '@/components/ui/editor-dialog';
import { TextAreaField, TextField } from '@/components/ui/form-fields';
import { apiRequest, ClientApiError } from '@/lib/client/api';
import { formatEditableNumber, parseDecimal } from '@/lib/numbers';
import type { Ingredient, RevisionedRecipe } from '@/lib/recipes/types';

type Row = {
  key: number;
  name: string;
  amount: string;
  unit: string;
};

type RecipeEditorProps = {
  recipe: RevisionedRecipe | null;
  onClose: () => void;
  onSaved: (id: string) => void;
  onConflict: (message: string) => void;
  onUnauthorized: () => void;
};

const UNITS = ['g', 'kg', 'ml', 'L', 'butir', 'sdt', 'sdm', 'buah'];

export function RecipeEditor({
  recipe,
  onClose,
  onSaved,
  onConflict,
  onUnauthorized
}: RecipeEditorProps) {
  const counter = useRef(0);
  const [rows, setRows] = useState<Row[]>(() =>
    recipe && recipe.ingredients.length
      ? recipe.ingredients.map((ingredient) => makeRow(ingredient))
      : [makeRow()]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function makeRow(ingredient?: Ingredient): Row {
    return {
      key: counter.current++,
      name: ingredient?.name ?? '',
      amount: ingredient ? formatEditableNumber(ingredient.amount) : '',
      unit: ingredient?.unit ?? 'g'
    };
  }

  function updateRow(key: number, patch: Partial<Row>) {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row))
    );
  }

  function addRow() {
    const row = makeRow();
    setRows((current) => [...current, row]);
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLInputElement>(`[data-row-key="${row.key}"] .ingredient-name`)
        ?.focus();
    });
  }

  function removeRow(key: number) {
    setRows((current) => (current.length === 1 ? current : current.filter((row) => row.key !== key)));
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('.add-row')?.focus();
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const steps = String(data.get('method') ?? '').trim();
    const oven = String(data.get('oven') ?? '').trim();
    const temperature = oven ? parseDecimal(oven) : null;

    setError('');

    const badRow = rows.findIndex((row) => {
      const amount = parseDecimal(row.amount);
      return !Number.isFinite(amount) || amount <= 0;
    });
    if (badRow >= 0) {
      setError(`Jumlah bahan ke-${badRow + 1} harus lebih dari nol.`);
      document
        .querySelector<HTMLInputElement>(
          `[data-row-key="${rows[badRow].key}"] .ingredient-amount`
        )
        ?.focus();
      return;
    }
    if (!name) {
      setError('Isi nama resep.');
      document.querySelector<HTMLInputElement>('#f-name')?.focus();
      return;
    }
    if (!steps) {
      setError('Isi langkah pembuatan.');
      document.querySelector<HTMLTextAreaElement>('#f-method')?.focus();
      return;
    }
    if (temperature !== null && (!Number.isFinite(temperature) || temperature <= 0)) {
      setError('Masukkan suhu panggang lebih dari nol atau kosongkan.');
      document.querySelector<HTMLInputElement>('#f-oven')?.focus();
      return;
    }

    const payload = {
      name,
      ingredients: rows.map((row) => ({
        name: row.name.trim(),
        amount: parseDecimal(row.amount),
        unit: row.unit.trim()
      })),
      steps,
      temperature,
      rev: recipe?.rev
    };

    setSaving(true);
    try {
      const result = await apiRequest<{ id: string }>(
        recipe ? `/api/admin/recipes/${encodeURIComponent(recipe.id)}` : '/api/admin/recipes',
        recipe ? 'PUT' : 'POST',
        payload
      );
      onSaved(result.id);
    } catch (caught) {
      if (caught instanceof ClientApiError && caught.status === 401) {
        onUnauthorized();
        return;
      }
      if (caught instanceof ClientApiError && (caught.status === 409 || caught.status === 404)) {
        onConflict(caught.message);
        return;
      }
      setError(caught instanceof Error ? caught.message : 'Resep gagal disimpan.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <EditorDialog
      eyebrow="Buku resep"
      title={recipe ? 'Edit resep' : 'Tambah resep'}
      error={error}
      saving={saving}
      saveLabel="Simpan resep"
      onSubmit={handleSubmit}
      onClose={onClose}
      dialogClassName="recipe-editor"
    >
      <div className="grid">
        <TextField
          label="Nama resep"
          name="name"
          maxLength={120}
          required
          defaultValue={recipe?.name ?? ''}
        />
        <TextField
          label="Suhu panggang (°C)"
          name="oven"
          inputMode="decimal"
          placeholder="Misalnya, 160"
          hint="Boleh dikosongkan untuk resep tanpa oven."
          defaultValue={
            recipe?.temperature == null ? '' : formatEditableNumber(recipe.temperature)
          }
        />
      </div>

      <fieldset className="group ingredients">
        <legend>Bahan untuk 1 resep</legend>
        <div className="ingredient-rows">
          {rows.map((row, index) => (
            <div className="ingredient-row" key={row.key} data-row-key={row.key}>
              <label>
                Nama bahan
                <input
                  className="ingredient-name"
                  maxLength={100}
                  required
                  value={row.name}
                  onChange={(event) => updateRow(row.key, { name: event.target.value })}
                />
              </label>
              <label>
                Jumlah
                <input
                  className="ingredient-amount"
                  inputMode="decimal"
                  required
                  value={row.amount}
                  onChange={(event) => updateRow(row.key, { amount: event.target.value })}
                />
              </label>
              <label>
                Satuan
                <input
                  className="ingredient-unit"
                  maxLength={30}
                  list="units"
                  required
                  value={row.unit}
                  onChange={(event) => updateRow(row.key, { unit: event.target.value })}
                />
              </label>
              <button
                type="button"
                className="plain remove-row"
                aria-label={`Hapus bahan ke-${index + 1}`}
                disabled={rows.length === 1}
                onClick={() => removeRow(row.key)}
              >
                Hapus
              </button>
            </div>
          ))}
          <datalist id="units">
            {UNITS.map((unit) => (
              <option key={unit} value={unit} />
            ))}
          </datalist>
        </div>
        <button
          type="button"
          className="add-row"
          onClick={addRow}
          disabled={rows.length >= 100}
        >
          Tambah bahan
        </button>
      </fieldset>

      <TextAreaField
        label="Cara membuat"
        name="method"
        rows={5}
        maxLength={12_000}
        required
        hint="Tulis satu langkah per baris."
        defaultValue={recipe?.steps ?? ''}
      />
    </EditorDialog>
  );
}
