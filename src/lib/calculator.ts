export type CalculatorOperator = '÷' | '×' | '−' | '+';

export type CalculatorState = {
  /** Raw current entry, always dot-decimal ("12.5") or exponent for results. */
  display: string;
  accumulator: number | null;
  operator: CalculatorOperator | null;
  /** The next digit starts a fresh entry. */
  replace: boolean;
  /** An operator was just pressed and the right operand has not started. */
  waiting: boolean;
  error: string | null;
  /** Completed expression shown after equals, e.g. "12 + 5 =". */
  history: string;
  lastOperator: CalculatorOperator | null;
  lastOperand: number | null;
};

export type CalculatorAction =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; operator: CalculatorOperator }
  | { type: 'equals' }
  | { type: 'clear' }
  | { type: 'backspace' }
  | { type: 'toggle-sign' }
  | { type: 'percent' };

export const MAX_CALCULATOR_DIGITS = 15;

export function createInitialCalculatorState(): CalculatorState {
  return {
    display: '0',
    accumulator: null,
    operator: null,
    replace: true,
    waiting: false,
    error: null,
    history: '',
    lastOperator: null,
    lastOperand: null
  };
}

/** Keeps results free of float noise such as 0.30000000000000004. */
export function numberToRaw(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return String(Number(value.toPrecision(12)));
}

/** Formats a raw entry the Indonesian way: 1.234,5 and minus sign −. */
export function formatCalculatorValue(raw: string): string {
  if (raw.includes('e') || raw.includes('E')) {
    return new Intl.NumberFormat('id-ID', { maximumSignificantDigits: 12 }).format(Number(raw));
  }
  const negative = raw.startsWith('-');
  const body = negative ? raw.slice(1) : raw;
  const [wholeRaw, fraction] = body.split('.');
  const whole = (wholeRaw || '0').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const fractionPart = fraction === undefined ? '' : `,${fraction}`;
  return `${negative ? '−' : ''}${whole}${fractionPart}`;
}

export function formatCalculatorNumber(value: number): string {
  return formatCalculatorValue(numberToRaw(value));
}

function calculate(
  left: number,
  right: number,
  operator: CalculatorOperator
): number | null {
  switch (operator) {
    case '+':
      return left + right;
    case '−':
      return left - right;
    case '×':
      return left * right;
    case '÷':
      return right === 0 ? null : left / right;
  }
}

function failDivision(): CalculatorState {
  return {
    ...createInitialCalculatorState(),
    error: 'Tidak bisa dibagi nol'
  };
}

function digitCount(raw: string): number {
  return raw.replace(/[-.]/g, '').length;
}

export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction
): CalculatorState {
  switch (action.type) {
    case 'clear':
      return createInitialCalculatorState();

    case 'digit': {
      if (state.error) {
        return {
          ...createInitialCalculatorState(),
          display: action.digit,
          replace: false
        };
      }

      const fresh = state.replace;
      let display = state.display;

      if (fresh) {
        display = action.digit;
      } else {
        if (digitCount(display) >= MAX_CALCULATOR_DIGITS) return state;
        if (display === '0') display = action.digit;
        else if (display === '-0') display = `-${action.digit}`;
        else display = `${display}${action.digit}`;
      }

      return {
        ...state,
        display,
        replace: false,
        waiting: fresh ? false : state.waiting,
        error: null,
        history: fresh && state.operator === null ? '' : state.history,
        lastOperator: null,
        lastOperand: null
      };
    }

    case 'decimal': {
      if (state.error) {
        return {
          ...createInitialCalculatorState(),
          display: '0.',
          replace: false
        };
      }

      if (state.replace) {
        return {
          ...state,
          display: '0.',
          replace: false,
          waiting: false,
          error: null,
          history: state.operator === null ? '' : state.history,
          lastOperator: null,
          lastOperand: null
        };
      }

      if (state.display.includes('.')) return state;
      return {
        ...state,
        display: `${state.display}.`,
        waiting: false,
        lastOperator: null,
        lastOperand: null
      };
    }

    case 'operator': {
      if (state.error) return createInitialCalculatorState();

      if (state.operator && state.accumulator !== null) {
        if (state.waiting) {
          return { ...state, operator: action.operator };
        }

        const result = calculate(
          state.accumulator,
          Number(state.display),
          state.operator
        );
        if (result === null) return failDivision();

        return {
          ...state,
          display: numberToRaw(result),
          accumulator: result,
          operator: action.operator,
          replace: true,
          waiting: true,
          error: null,
          history: '',
          lastOperator: null,
          lastOperand: null
        };
      }

      return {
        ...state,
        accumulator: Number(state.display),
        operator: action.operator,
        replace: true,
        waiting: true,
        error: null,
        history: '',
        lastOperator: null,
        lastOperand: null
      };
    }

    case 'equals': {
      if (state.error) return createInitialCalculatorState();

      if (state.operator && state.accumulator !== null) {
        const right = state.waiting ? state.accumulator : Number(state.display);
        const result = calculate(state.accumulator, right, state.operator);
        if (result === null) return failDivision();

        return {
          ...state,
          display: numberToRaw(result),
          accumulator: null,
          operator: null,
          replace: true,
          waiting: false,
          error: null,
          history: `${formatCalculatorNumber(state.accumulator)} ${state.operator} ${formatCalculatorNumber(right)} =`,
          lastOperator: state.operator,
          lastOperand: right
        };
      }

      if (state.lastOperator !== null && state.lastOperand !== null) {
        const left = Number(state.display);
        const result = calculate(left, state.lastOperand, state.lastOperator);
        if (result === null) return failDivision();

        return {
          ...state,
          display: numberToRaw(result),
          replace: true,
          waiting: false,
          error: null,
          history: `${formatCalculatorNumber(left)} ${state.lastOperator} ${formatCalculatorNumber(state.lastOperand)} =`
        };
      }

      return state;
    }

    case 'backspace': {
      if (state.error) return createInitialCalculatorState();

      if (state.replace) {
        if (state.operator && state.waiting) return state;
        return createInitialCalculatorState();
      }

      let display = state.display.slice(0, -1);
      if (display === '' || display === '-') display = '0';

      return {
        ...state,
        display,
        replace: false,
        lastOperator: null,
        lastOperand: null
      };
    }

    case 'toggle-sign': {
      if (state.error) return createInitialCalculatorState();
      if (state.waiting) return state;
      if (state.display === '0') return state;

      const display = state.display.startsWith('-')
        ? state.display.slice(1)
        : `-${state.display}`;

      return {
        ...state,
        display,
        lastOperator: null,
        lastOperand: null
      };
    }

    case 'percent': {
      if (state.error) return createInitialCalculatorState();
      if (state.waiting) return state;

      const current = Number(state.display);
      const contextual =
        state.accumulator !== null &&
        (state.operator === '+' || state.operator === '−');
      const result = contextual
        ? (state.accumulator! * current) / 100
        : current / 100;

      return {
        ...state,
        display: numberToRaw(result),
        replace: true,
        waiting: false,
        error: null,
        history: '',
        lastOperator: null,
        lastOperand: null
      };
    }
  }
}

export function calculatorActionForKey(key: string): CalculatorAction | null {
  if (/^[0-9]$/.test(key)) return { type: 'digit', digit: key };

  switch (key) {
    case '.':
    case ',':
      return { type: 'decimal' };
    case '+':
      return { type: 'operator', operator: '+' };
    case '-':
      return { type: 'operator', operator: '−' };
    case '*':
    case 'x':
    case 'X':
      return { type: 'operator', operator: '×' };
    case '/':
      return { type: 'operator', operator: '÷' };
    case 'Enter':
    case '=':
      return { type: 'equals' };
    case 'Backspace':
      return { type: 'backspace' };
    case 'Delete':
    case 'c':
    case 'C':
      return { type: 'clear' };
    case '%':
      return { type: 'percent' };
    default:
      return null;
  }
}
