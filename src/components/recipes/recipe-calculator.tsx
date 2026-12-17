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
    <details className="widget calculator">
      <summary className="widget-head calculator-summary">
        <span className="widget-icon">
          <Icon name="grid" />
        </span>
        <span className="widget-title">Kalkulator bahan</span>
        <span className="calc-readout" aria-hidden="true">
          <strong>{calc.valid ? formatNumber(calc.factor) : '—'}</strong>
          <small>×</small>
        </span>
        <span className="calculator-chevron" aria-hidden="true">
          <Icon name="chevron-right" />
        </span>
      </summary>

      <div className="calculator-panel">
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
      </div>
    </details>
  );
}
