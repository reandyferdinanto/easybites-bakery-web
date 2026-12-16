'use client';

import { Icon } from '@/components/ui/icon';
import { formatEditableNumber, formatNumber } from '@/lib/numbers';
import type { RecipeCalculatorState } from '@/hooks/use-recipe-calculator';

type RecipeCalculatorProps = {
  calc: RecipeCalculatorState;
};

const PRESETS = [0.5, 1, 2] as const;

export function RecipeCalculator({ calc }: RecipeCalculatorProps) {
  return (
    <section className="widget calculator" aria-labelledby="calc-heading">
      <header className="widget-head">
        <span className="widget-icon">
          <Icon name="grid" />
        </span>
        <h3 id="calc-heading" className="widget-title">
          Kalkulator bahan
        </h3>
        <span className="calc-readout" aria-hidden="true">
          <strong>{calc.valid ? formatNumber(calc.factor) : '—'}</strong>
          <small>×</small>
        </span>
      </header>

      <label className="widget-label" htmlFor="scale">
        Jumlah resep
      </label>
      <div className="scale-line">
        <input
          id="scale"
          className="input"
          type="text"
          inputMode="decimal"
          value={calc.scale}
          autoComplete="off"
          aria-invalid={!calc.valid}
          aria-describedby="scale-help"
          onChange={(event) => calc.setScale(event.target.value)}
        />
        <div className="presets" role="group" aria-label="Pengali cepat">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              aria-pressed={calc.valid && Number(preset) === calc.factor}
              onClick={() => calc.applyPreset(preset)}
            >
              {formatEditableNumber(preset)}×
            </button>
          ))}
        </div>
      </div>

      <p id="scale-help" className={`calculation${calc.valid ? '' : ' is-invalid'}`} role="status">
        {calc.message}
      </p>
    </section>
  );
}
