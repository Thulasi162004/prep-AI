import { useEffect, useState } from "react";

function Calculator() {
  const [display, setDisplay] = useState("0");

  // ================= NUMBER =================

  const handleNumber = (number) => {
    setDisplay((prev) =>
      prev === "0" || prev === "Error"
        ? number
        : prev + number
    );
  };

  // ================= CLEAR =================

  const handleClear = () => {
    setDisplay("0");
  };

  // ================= BACKSPACE =================

  const handleBackspace = () => {
    setDisplay((prev) => {
      if (prev === "Error" || prev.length <= 1) {
        return "0";
      }

      return prev.slice(0, -1);
    });
  };

  // ================= PERCENTAGE =================

  const handlePercentage = () => {
    try {
      const value = parseFloat(display);

      if (Number.isNaN(value)) {
        setDisplay("Error");
        return;
      }

      setDisplay(String(value / 100));
    } catch {
      setDisplay("Error");
    }
  };

  // ================= OPERATOR =================

  const handleOperator = (operator) => {
    setDisplay((prev) => {
      if (prev === "Error") {
        return "0";
      }

      // Don't allow two operators together
      if (
        ["+", "-", "*", "/"].includes(
          prev.slice(-1)
        )
      ) {
        return prev.slice(0, -1) + operator;
      }

      return prev + operator;
    });
  };

  // ================= DECIMAL =================

  const handleDecimal = () => {
    setDisplay((prev) => {
      if (prev === "Error") {
        return "0.";
      }

      // Get the current number after the last operator
      const parts = prev.split(/[+\-*/]/);
      const currentNumber =
        parts[parts.length - 1];

      // Prevent multiple decimals
      if (currentNumber.includes(".")) {
        return prev;
      }

      // Add zero before decimal
      if (
        currentNumber === "" ||
        ["+", "-", "*", "/"].includes(
          prev.slice(-1)
        )
      ) {
        return prev + "0.";
      }

      return prev + ".";
    });
  };

  // ================= EQUAL =================

  const handleEqual = () => {
    try {
      if (
        display === "Error" ||
        !display
      ) {
        setDisplay("0");
        return;
      }

      const lastCharacter =
        display.slice(-1);

      // Don't calculate incomplete expression
      if (
        ["+", "-", "*", "/"].includes(
          lastCharacter
        )
      ) {
        return;
      }

      const result = Function(
        `"use strict"; return (${display})`
      )();

      if (!Number.isFinite(result)) {
        setDisplay("Error");
        return;
      }

      setDisplay(String(result));
    } catch {
      setDisplay("Error");
    }
  };

  // ================= KEYBOARD SUPPORT =================

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key;

      // Numbers
      if (/^[0-9]$/.test(key)) {
        handleNumber(key);
        return;
      }

      // Decimal
      if (key === ".") {
        handleDecimal();
        return;
      }

      // Operators
      if (
        key === "+" ||
        key === "-" ||
        key === "*" ||
        key === "/"
      ) {
        handleOperator(key);
        return;
      }

      // Enter / =
      if (
        key === "Enter" ||
        key === "="
      ) {
        event.preventDefault();
        handleEqual();
        return;
      }

      // Backspace
      if (key === "Backspace") {
        handleBackspace();
        return;
      }

      // Escape
      if (key === "Escape") {
        handleClear();
        return;
      }

      // Percentage
      if (key === "%") {
        handlePercentage();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  return (
    <div className="w-72 rounded-xl bg-white shadow-xl border border-gray-200 p-4">

      {/* ================= DISPLAY ================= */}

      <div
        className="mb-4 rounded-lg bg-gray-100 px-4 py-3 text-right text-2xl font-semibold text-gray-800 overflow-hidden"
        style={{
          minHeight: "52px",
        }}
      >
        {display}
      </div>

      {/* ================= BUTTONS ================= */}

      <div className="grid grid-cols-4 gap-2">

        {/* AC */}

        <button
          onClick={handleClear}
          className="rounded-lg bg-red-100 py-3 font-semibold text-red-600 hover:bg-red-200 transition"
        >
          AC
        </button>

        {/* PERCENTAGE */}

        <button
          onClick={handlePercentage}
          className="rounded-lg bg-gray-100 py-3 font-semibold hover:bg-gray-200 transition"
        >
          %
        </button>

        {/* BACKSPACE */}

        <button
          onClick={handleBackspace}
          className="rounded-lg bg-gray-100 py-3 font-semibold hover:bg-gray-200 transition"
        >
          ⌫
        </button>

        {/* DIVIDE */}

        <button
          onClick={() =>
            handleOperator("/")
          }
          className="rounded-lg bg-gray-100 py-3 font-semibold hover:bg-gray-200 transition"
        >
          ÷
        </button>

        {/* 7 */}

        <button
          onClick={() => handleNumber("7")}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          7
        </button>

        {/* 8 */}

        <button
          onClick={() => handleNumber("8")}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          8
        </button>

        {/* 9 */}

        <button
          onClick={() => handleNumber("9")}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          9
        </button>

        {/* MULTIPLY */}

        <button
          onClick={() =>
            handleOperator("*")
          }
          className="rounded-lg bg-gray-100 py-3 font-semibold hover:bg-gray-200 transition"
        >
          ×
        </button>

        {/* 4 */}

        <button
          onClick={() => handleNumber("4")}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          4
        </button>

        {/* 5 */}

        <button
          onClick={() => handleNumber("5")}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          5
        </button>

        {/* 6 */}

        <button
          onClick={() => handleNumber("6")}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          6
        </button>

        {/* MINUS */}

        <button
          onClick={() =>
            handleOperator("-")
          }
          className="rounded-lg bg-gray-100 py-3 font-semibold hover:bg-gray-200 transition"
        >
          −
        </button>

        {/* 1 */}

        <button
          onClick={() => handleNumber("1")}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          1
        </button>

        {/* 2 */}

        <button
          onClick={() => handleNumber("2")}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          2
        </button>

        {/* 3 */}

        <button
          onClick={() => handleNumber("3")}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          3
        </button>

        {/* PLUS */}

        <button
          onClick={() =>
            handleOperator("+")
          }
          className="rounded-lg bg-gray-100 py-3 font-semibold hover:bg-gray-200 transition"
        >
          +
        </button>

        {/* 0 */}

        <button
          onClick={() => handleNumber("0")}
          className="col-span-2 rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          0
        </button>

        {/* DECIMAL */}

        <button
          onClick={handleDecimal}
          className="rounded-lg bg-gray-50 py-3 font-semibold hover:bg-gray-100 transition"
        >
          .
        </button>

        {/* EQUAL */}

        <button
          onClick={handleEqual}
          className="rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 transition"
        >
          =
        </button>
      </div>
    </div>
  );
}

export default Calculator;