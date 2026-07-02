import { useCallback, useEffect, type MouseEvent } from "react";

import "./App.css";
import { mapKeyboardInput, useCalculator, type Action } from "./useCalculator";

type KeyConfig = {
  label: Action;
  className?: string;
  ariaLabel?: string;
};

const KEYS: KeyConfig[] = [
  { label: "C", ariaLabel: "Clear" },
  { label: "DEL", className: "del", ariaLabel: "Delete last digit" },
  { label: "÷", ariaLabel: "Divide" },
  { label: "×", ariaLabel: "Multiply" },
  { label: "7" },
  { label: "8" },
  { label: "9" },
  { label: "-", ariaLabel: "Subtract" },
  { label: "4" },
  { label: "5" },
  { label: "6" },
  { label: "+", ariaLabel: "Add" },
  { label: "1" },
  { label: "2" },
  { label: "3" },
  { label: "=", className: "equal", ariaLabel: "Equals" },
  { label: "0", className: "zero" },
  { label: "." },
];

function App() {
  const { display, applyAction } = useCalculator();

  const handleButtonClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      applyAction(event.currentTarget.value as Action);
    },
    [applyAction],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = mapKeyboardInput(event.key);
      if (!action) {
        return;
      }

      event.preventDefault();
      applyAction(action);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [applyAction]);

  return (
    <main className="page">
      <section className="calculator" aria-label="Calculator">
        <div className="display">
          <output className="displayText" aria-live="polite">
            {display}
          </output>
        </div>

        <div className="keys">
          {KEYS.map(({ label, className, ariaLabel }) => (
            <button
              key={label}
              type="button"
              value={label}
              className={className ? `button ${className}` : "button"}
              aria-label={ariaLabel ?? label}
              onClick={handleButtonClick}
            >
              {label}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;
