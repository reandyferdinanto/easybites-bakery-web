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

type SubRecipeDraft = {
  key: number;
  name: string;
  rows: Row[];
};

type RecipeEditorProps = {
  recipe: RevisionedRecipe | null;
  /** Verified admin key attached to existing-recipe saves; absent when creating. */
  adminKey?: string;
  onClose: () => void;
  onSaved: (id: string) => void;
  onConflict: (message: string) => void;
  onUnauthorized: () => void;
};

const UNITS = ['g', 'kg', 'ml', 'L', 'butir', 'sdt', 'sdm', 'buah'];
const MAX_SUB_RECIPES = 20;

export function RecipeEditor({
  recipe,
  adminKey,
  onClose,
  onSaved,
  onConflict,
  onUnauthorized
}: RecipeEditorProps) {
  const counter = useRef(0);

  function makeRow(ingredient?: Ingredient): Row {
    return {
      key: counter.current++,
      name: ingredient?.name ?? '',
      amount: ingredient ? formatEditableNumber(ingredient.amount) : '',
      unit: ingredient?.unit ?? 'g'
    };
  }

  const [rows, setRows] = useState<Row[]>(() =>
    recipe && recipe.ingredients.length ? recipe.ingredients.map(makeRow) : [makeRow()]
  );
  const [subRecipes, setSubRecipes] = useState<SubRecipeDraft[]>(() =>
    (recipe?.subRecipes ?? []).map((sub) => ({
      key: counter.current++,
      name: sub.name,
      rows: sub.ingredients.length ? sub.ingredients.map(makeRow) : [makeRow()]
    }))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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

  function updateSubName(key: number, name: string) {
    setSubRecipes((current) =>
      current.map((sub) => (sub.key === key ? { ...sub, name } : sub))
    );
  }

  function updateSubRow(subKey: number, rowKey: number, patch: Partial<Row>) {
    setSubRecipes((current) =>
      current.map((sub) =>
        sub.key === subKey
          ? {
              ...sub,
              rows: sub.rows.map((row) => (row.key === rowKey ? { ...row, ...patch } : row))
            }
          : sub
      )
    );
  }

  function addSubRecipe() {
    const sub: SubRecipeDraft = { key: counter.current++, name: '', rows: [makeRow()] };
    setSubRecipes((current) => [...current, sub]);
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLInputElement>(`[data-sub-key="${sub.key}"] .subrecipe-name`)
        ?.focus();
    });
  }

  function removeSubRecipe(key: number) {
    setSubRecipes((current) => current.filter((sub) => sub.key !== key));
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('.add-subrecipe')?.focus();
    });
  }

  function addSubRow(subKey: number) {
    const row = makeRow();
    setSubRecipes((current) =>
      current.map((sub) => (sub.key === subKey ? { ...sub, rows: [...sub.rows, row] } : sub))
    );
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLInputElement>(`[data-row-key="${row.key}"] .ingredient-name`)
        ?.focus();
    });
  }

  function removeSubRow(subKey: number, rowKey: number) {
    setSubRecipes((current) =>
      current.map((sub) =>
        sub.key === subKey
          ? {
              ...sub,
              rows:
                sub.rows.length === 1 ? sub.rows : sub.rows.filter((row) => row.key !== rowKey)
            }
          : sub
      )
    );
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>(`[data-sub-key="${subKey}"] .add-row`)?.focus();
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

    for (let subIndex = 0; subIndex < subRecipes.length; subIndex += 1) {
      const sub = subRecipes[subIndex];
      const subName = sub.name.trim();
      if (!subName) {
        setError(`Isi nama resep pelengkap ke-${subIndex + 1}.`);
        document
          .querySelector<HTMLInputElement>(`[data-sub-key="${sub.key}"] .subrecipe-name`)
          ?.focus();
        return;
      }
      const badSubRow = sub.rows.findIndex((row) => {
        const amount = parseDecimal(row.amount);
        return !Number.isFinite(amount) || amount <= 0;
      });
      if (badSubRow >= 0) {
        setError(
          `Jumlah bahan ke-${badSubRow + 1} pada resep pelengkap "${subName}" harus lebih dari nol.`
        );
        document
          .querySelector<HTMLInputElement>(
            `[data-row-key="${sub.rows[badSubRow].key}"] .ingredient-amount`
          )
          ?.focus();
        return;
      }
    }

    const payload = {
      name,
      ingredients: rows.map((row) => ({
        name: row.name.trim(),
        amount: parseDecimal(row.amount),
        unit: row.unit.trim()
      })),
      subRecipes: subRecipes.map((sub) => ({
        name: sub.name.trim(),
        ingredients: sub.rows.map((row) => ({
          name: row.name.trim(),
          amount: parseDecimal(row.amount),
          unit: row.unit.trim()
        }))
      })),
      steps,
      temperature,
      rev: recipe?.rev,
      ...(recipe ? { key: adminKey } : {})
    };

    setSaving(true);
    try {
      const result = await apiRequest<{ id: string }>(
        recipe ? `/api/admin/recipes/${encodeURIComponent(recipe.id)}` : '/api/admin/recipes',
        recipe ? 'PUT' : 'POST',
        payload
      );
      // The PUT endpoint only acknowledges the save; keep editing the same recipe.
      onSaved(recipe ? recipe.id : result.id);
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

      <fieldset className="ingredients">
        <legend>Resep pelengkap</legend>
        <p className="hint">
          Untuk topping, olesan, isian, atau taburan. Tampil terpisah di bawah resep.
        </p>
        {subRecipes.map((sub, subIndex) => {
          const label = sub.name.trim() || `pelengkap ke-${subIndex + 1}`;
          return (
            <div className="subrecipe-edit" key={sub.key} data-sub-key={sub.key}>
              <div className="subrecipe-edit-head">
                <label>
                  Nama resep pelengkap
                  <input
                    className="subrecipe-name"
                    maxLength={100}
                    required
                    placeholder="Misalnya, Olesan"
                    aria-label={`Nama resep pelengkap ke-${subIndex + 1}`}
                    value={sub.name}
                    onChange={(event) => updateSubName(sub.key, event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="plain remove-subrecipe"
                  aria-label={`Hapus resep pelengkap ${label}`}
                  onClick={() => removeSubRecipe(sub.key)}
                >
                  Hapus
                </button>
              </div>
              <div className="ingredient-rows">
                {sub.rows.map((row, rowIndex) => (
                  <div className="ingredient-row" key={row.key} data-row-key={row.key}>
                    <label>
                      Nama bahan
                      <input
                        className="ingredient-name"
                        maxLength={100}
                        required
                        aria-label={`Nama bahan ke-${rowIndex + 1} untuk ${label}`}
                        value={row.name}
                        onChange={(event) =>
                          updateSubRow(sub.key, row.key, { name: event.target.value })
                        }
                      />
                    </label>
                    <label>
                      Jumlah
                      <input
                        className="ingredient-amount"
                        inputMode="decimal"
                        required
                        aria-label={`Jumlah bahan ke-${rowIndex + 1} untuk ${label}`}
                        value={row.amount}
                        onChange={(event) =>
                          updateSubRow(sub.key, row.key, { amount: event.target.value })
                        }
                      />
                    </label>
                    <label>
                      Satuan
                      <input
                        className="ingredient-unit"
                        maxLength={30}
                        list="units"
                        required
                        aria-label={`Satuan bahan ke-${rowIndex + 1} untuk ${label}`}
                        value={row.unit}
                        onChange={(event) =>
                          updateSubRow(sub.key, row.key, { unit: event.target.value })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      className="plain remove-row"
                      aria-label={`Hapus bahan ke-${rowIndex + 1} untuk ${label}`}
                      disabled={sub.rows.length === 1}
                      onClick={() => removeSubRow(sub.key, row.key)}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="add-row"
                onClick={() => addSubRow(sub.key)}
                disabled={sub.rows.length >= 100}
              >
                Tambah bahan
              </button>
            </div>
          );
        })}
        <button
          type="button"
          className="add-row add-subrecipe"
          onClick={addSubRecipe}
          disabled={subRecipes.length >= MAX_SUB_RECIPES}
        >
          Tambah resep pelengkap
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
