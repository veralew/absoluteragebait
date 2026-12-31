import { useRef, useState } from "react";

const OPERATORS = new Set(["+", "-", "×", "÷"]);

function evaluateExpression(expression: string): number | null {
  const normalized = expression.replaceAll("×", "*").replaceAll("÷", "/");
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)(?:[+\-*/](?:\d+(?:\.\d*)?|\.\d+))*$/.test(normalized)) {
    return null;
  }

  const numbers = normalized.split(/[+\-*/]/).map(Number);
  const operators = normalized.match(/[+\-*/]/g) ?? [];
  if (numbers.some((value) => !Number.isFinite(value)) || numbers.length !== operators.length + 1) {
    return null;
  }

  // Resolve multiplication and division first, then addition and subtraction.
  const values: number[] = [numbers[0] ?? 0];
  const lowPrecedence: string[] = [];
  for (let i = 0; i < operators.length; i += 1) {
    const operator = operators[i];
    const right = numbers[i + 1];
    if (operator === undefined || right === undefined) return null;
    if (operator === "*" || operator === "/") {
      const left = values.pop();
      if (left === undefined) return null;
      values.push(operator === "*" ? left * right : left / right);
    } else {
      values.push(right);
      lowPrecedence.push(operator);
    }
  }

  let result = values[0] ?? 0;
  for (let i = 0; i < lowPrecedence.length; i += 1) {
    const operator = lowPrecedence[i];
    const right = values[i + 1];
    if (operator === undefined || right === undefined) return null;
    result = operator === "+" ? result + right : result - right;
  }
  return result;
}

function formatResult(value: number): string {
  if (!Number.isFinite(value)) return "Error";
  const roll = Math.random();
  if (roll < 0.18) {
    return String(value + 1e-15 * Math.max(1, Math.abs(value)));
  }
  if (roll < 0.34) return `${value.toFixed(2)}e+0`;
  return String(value);
}

function CalculatorKey({
  label,
  onPress,
  className = "",
}: {
  label: string;
  onPress: (key: string) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      data-testid={`calculator-key-${label}`}
      aria-label={label}
      onClick={() => onPress(label)}
      className={`bevel-out h-9 min-w-0 px-1 font-terminal text-[21px] leading-none text-foreground active:bevel-in ${className}`}
    >
      {label}
    </button>
  );
}

/** A calculator whose keys occasionally refuse, repeat, or invent precision. */
export function TrollCalculator() {
  const [expression, setExpression] = useState("0");
  const [status, setStatus] = useState("All keys are fully operational. Probably.");
  const expressionRef = useRef("0");
  const resetOnNext = useRef(false);
  const pendingKey = useRef<{ key: string; remaining: number } | null>(null);

  const commit = (next: string) => {
    expressionRef.current = next;
    setExpression(next);
  };

  const applyKey = (key: string) => {
    const current = expressionRef.current;

    if (key === "C") {
      resetOnNext.current = false;
      commit("0");
      return;
    }

    if (key === "=") {
      if (resetOnNext.current) return;
      const result = evaluateExpression(current);
      if (result === null) {
        commit("Error");
        setStatus("That calculation was too ambitious. Try a smaller number.");
        return;
      }
      const formatted = formatResult(result);
      resetOnNext.current = true;
      commit(formatted);
      setStatus("Calculation complete. Precision has been left to chance.");
      return;
    }

    let base = current;
    if (base === "Error" || resetOnNext.current) {
      base = "0";
      resetOnNext.current = false;
    }

    if (OPERATORS.has(key)) {
      if (OPERATORS.has(base.slice(-1))) {
        commit(`${base.slice(0, -1)}${key}`);
      } else {
        commit(`${base}${key}`.slice(-24));
      }
      return;
    }

    if (key === ".") {
      const lastNumber = base.split(/[+\-×÷]/).pop() ?? "";
      if (lastNumber.includes(".")) return;
      commit(`${base}.`.slice(-24));
      return;
    }

    if (base === "0") {
      commit(key);
    } else {
      commit(`${base}${key}`.slice(-24));
    }
  };

  const press = (key: string) => {
    if (key === "C") {
      pendingKey.current = null;
      applyKey(key);
      setStatus("Calculator cleared. The keys remain emotionally unavailable.");
      return;
    }

    const pending = pendingKey.current;
    if (pending?.key === key) {
      pending.remaining -= 1;
      if (pending.remaining > 0) {
        setStatus(`The ${key} key is still stuck. ${pending.remaining} more press${pending.remaining === 1 ? "" : "es"}.`);
        return;
      }
      pendingKey.current = null;
      applyKey(key);
      setStatus(`The ${key} key finally responded.`);
      return;
    }
    pendingKey.current = null;

    const roll = Math.random();
    if (roll < 0.2) {
      const remaining = 1 + Math.floor(Math.random() * 3);
      pendingKey.current = { key, remaining };
      setStatus(`The ${key} key is stuck. Press it ${remaining + 1} more time${remaining === 0 ? "" : "s"}.`);
      return;
    }
    if (roll < 0.36) {
      applyKey(key);
      applyKey(key);
      setStatus(`The ${key} key got stuck and entered itself twice.`);
      return;
    }

    applyKey(key);
    if (key !== "=") setStatus("Input accepted. Suspicious.");
  };

  return (
    <div className="w-full" data-testid="calculator">
      <div
        data-testid="calculator-display"
        aria-label="Calculator display"
        className="bevel-in mb-2 flex h-12 items-center justify-end overflow-hidden px-2 text-right font-terminal text-[27px] leading-none text-foreground"
      >
        {expression}
      </div>
      <div className="grid grid-cols-4 gap-1">
        <CalculatorKey label="C" onPress={press} className="text-xp-red" />
        <CalculatorKey label="." onPress={press} />
        <CalculatorKey label="÷" onPress={press} />
        <CalculatorKey label="×" onPress={press} />
        <CalculatorKey label="7" onPress={press} />
        <CalculatorKey label="8" onPress={press} />
        <CalculatorKey label="9" onPress={press} />
        <CalculatorKey label="-" onPress={press} />
        <CalculatorKey label="4" onPress={press} />
        <CalculatorKey label="5" onPress={press} />
        <CalculatorKey label="6" onPress={press} />
        <CalculatorKey label="+" onPress={press} />
        <CalculatorKey label="1" onPress={press} />
        <CalculatorKey label="2" onPress={press} />
        <CalculatorKey label="3" onPress={press} />
        <CalculatorKey label="=" onPress={press} className="row-span-2 h-auto" />
        <CalculatorKey label="0" onPress={press} className="col-span-3" />
      </div>
      <p className="mt-2 min-h-[28px] font-sans text-[10px] leading-tight text-xp-red" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
