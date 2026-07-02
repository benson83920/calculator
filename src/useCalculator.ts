"use client";

import { useCallback, useState } from "react";
import BigNumber from "bignumber.js";

BigNumber.set({ DECIMAL_PLACES: 12, ROUNDING_MODE: BigNumber.ROUND_HALF_UP });

export type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
export type Operator = "+" | "-" | "×" | "÷";
export type Action = Digit | Operator | "." | "=" | "C" | "DEL";

type CalculatorState = {
  display: string;
  storedValue: string | null;
  operator: Operator | null;
  waitingForOperand: boolean;
  lastOperator: Operator | null;
  lastOperand: string | null;
  error: boolean;
};

const DIGITS = new Set<Digit>([
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
]);
const OPERATORS = new Set<Operator>(["+", "-", "×", "÷"]);

const INITIAL_STATE: CalculatorState = {
  display: "0",
  storedValue: null,
  operator: null,
  waitingForOperand: false,
  lastOperator: null,
  lastOperand: null,
  error: false,
};

function calculate(
  left: string,
  right: string,
  operator: Operator,
): string | null {
  const a = new BigNumber(left);
  const b = new BigNumber(right);
  let result: BigNumber;

  switch (operator) {
    case "+":
      result = a.plus(b);
      break;
    case "-":
      result = a.minus(b);
      break;
    case "×":
      result = a.times(b);
      break;
    case "÷":
      if (b.isZero()) {
        return null;
      }
      result = a.div(b);
      break;
    default:
      return null;
  }

  const formatted = result.isInteger()
    ? result.toFixed(0)
    : result.toFixed().replace(/\.?0+$/, "");

  return formatted || "0";
}

function setErrorState(): CalculatorState {
  return {
    ...INITIAL_STATE,
    display: "Error",
    error: true,
  };
}

function inputDigit(state: CalculatorState, digit: Digit): CalculatorState {
  if (state.error) {
    return {
      ...INITIAL_STATE,
      display: digit,
    };
  }

  if (state.waitingForOperand) {
    return {
      ...state,
      display: digit,
      waitingForOperand: false,
      lastOperator: null,
      lastOperand: null,
    };
  }

  return {
    ...state,
    display: state.display === "0" ? digit : `${state.display}${digit}`,
    lastOperator: null,
    lastOperand: null,
  };
}

function inputDecimal(state: CalculatorState): CalculatorState {
  if (state.error) {
    return {
      ...INITIAL_STATE,
      display: "0.",
    };
  }

  if (state.waitingForOperand) {
    return {
      ...state,
      display: "0.",
      waitingForOperand: false,
      lastOperator: null,
      lastOperand: null,
    };
  }

  if (state.display.includes(".")) {
    return state;
  }

  return {
    ...state,
    display: `${state.display}.`,
    lastOperator: null,
    lastOperand: null,
  };
}

function inputDelete(state: CalculatorState): CalculatorState {
  if (state.error) {
    return INITIAL_STATE;
  }

  if (state.waitingForOperand) {
    if (!state.operator) {
      return state;
    }

    return {
      ...state,
      operator: null,
      waitingForOperand: false,
      lastOperator: null,
      lastOperand: null,
    };
  }

  if (
    state.display.length === 1 ||
    (state.display.startsWith("-") && state.display.length === 2)
  ) {
    return {
      ...state,
      display: "0",
      lastOperator: null,
      lastOperand: null,
    };
  }

  return {
    ...state,
    display: state.display.slice(0, -1),
    lastOperator: null,
    lastOperand: null,
  };
}

function inputOperator(
  state: CalculatorState,
  nextOperator: Operator,
): CalculatorState {
  if (state.error) {
    return state;
  }

  const inputValue = state.display;

  if (state.operator && state.storedValue !== null) {
    if (state.waitingForOperand) {
      return {
        ...state,
        operator: nextOperator,
      };
    }

    const result = calculate(state.storedValue, inputValue, state.operator);
    if (result === null) {
      return setErrorState();
    }

    return {
      display: result,
      storedValue: result,
      operator: nextOperator,
      waitingForOperand: true,
      lastOperator: null,
      lastOperand: null,
      error: false,
    };
  }

  return {
    ...state,
    storedValue: inputValue,
    operator: nextOperator,
    waitingForOperand: true,
    lastOperator: null,
    lastOperand: null,
  };
}

function inputEquals(state: CalculatorState): CalculatorState {
  if (state.error) {
    return state;
  }

  const inputValue = state.display;

  if (state.operator && state.storedValue !== null) {
    const rightValue = state.waitingForOperand
      ? (state.lastOperand ?? inputValue)
      : inputValue;
    const result = calculate(state.storedValue, rightValue, state.operator);

    if (result === null) {
      return setErrorState();
    }

    return {
      display: result,
      storedValue: result,
      operator: null,
      waitingForOperand: true,
      lastOperator: state.operator,
      lastOperand: rightValue,
      error: false,
    };
  }

  if (state.lastOperator && state.lastOperand !== null) {
    const result = calculate(inputValue, state.lastOperand, state.lastOperator);

    if (result === null) {
      return setErrorState();
    }

    return {
      display: result,
      storedValue: result,
      operator: null,
      waitingForOperand: true,
      lastOperator: state.lastOperator,
      lastOperand: state.lastOperand,
      error: false,
    };
  }

  return state;
}

function updateCalculator(
  state: CalculatorState,
  action: Action,
): CalculatorState {
  if (action === "C") {
    return INITIAL_STATE;
  }

  if (action === "DEL") {
    return inputDelete(state);
  }

  if (action === ".") {
    return inputDecimal(state);
  }

  if (action === "=") {
    return inputEquals(state);
  }

  if (DIGITS.has(action as Digit)) {
    return inputDigit(state, action as Digit);
  }

  if (OPERATORS.has(action as Operator)) {
    return inputOperator(state, action as Operator);
  }

  return state;
}

export function mapKeyboardInput(key: string): Action | null {
  if (DIGITS.has(key as Digit)) {
    return key as Digit;
  }

  switch (key) {
    case "Enter":
    case "=":
      return "=";
    case "Backspace":
      return "DEL";
    case "Escape":
      return "C";
    case ".":
      return ".";
    case "+":
    case "-":
      return key;
    case "*":
    case "x":
    case "X":
      return "×";
    case "/":
      return "÷";
    default:
      return null;
  }
}

export function useCalculator() {
  const [calculator, setCalculator] = useState(() => INITIAL_STATE);

  const applyAction = useCallback((action: Action) => {
    setCalculator((current) => updateCalculator(current, action));
  }, []);

  return {
    display: calculator.display,
    applyAction,
  };
}
