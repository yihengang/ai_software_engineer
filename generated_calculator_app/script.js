// script.js
// Calculator logic, event handling, keyboard support, and theme toggle

// Constants referencing DOM elements
const display = document.getElementById('calc-display');
const buttons = document.querySelectorAll('.btn');
const body = document.body;

// State: current expression string
let expression = '';

// Helper to determine if a character is an operator
const isOperator = (c) => ['+', '-', '*', '/'].includes(c);

// Update the calculator display
function updateDisplay() {
    display.textContent = expression || '0';
}

// Append a character (digit, decimal point, or operator) to the expression
function appendCharacter(char) {
    // Digits are always allowed
    if (/^[0-9]$/.test(char)) {
        expression += char;
        updateDisplay();
        return;
    }

    // Decimal point handling – only one per number segment
    if (char === '.') {
        // Find the part of the expression after the last operator
        const lastOpIdx = Math.max(
            expression.lastIndexOf('+'),
            expression.lastIndexOf('-'),
            expression.lastIndexOf('*'),
            expression.lastIndexOf('/')
        );
        const currentNumber = expression.slice(lastOpIdx + 1);
        if (currentNumber.includes('.')) {
            // Already a decimal point in this number – ignore
            return;
        }
        // Prevent starting a number with just a decimal (e.g., " .5" is fine, we allow it)
        if (currentNumber.length === 0) {
            // If expression is empty, prepend a leading zero for clarity
            expression += '0';
        }
        expression += '.';
        updateDisplay();
        return;
    }

    // Operator handling – prevent multiple consecutive operators
    if (isOperator(char)) {
        if (expression === '' && char !== '-') {
            // Disallow leading operators except minus (to allow negative numbers)
            return;
        }
        const lastChar = expression[expression.length - 1];
        if (isOperator(lastChar)) {
            // Replace the previous operator with the new one
            expression = expression.slice(0, -1) + char;
            updateDisplay();
            return;
        }
        expression += char;
        updateDisplay();
        return;
    }
}

// Evaluate the current expression safely and display the result
function calculateResult() {
    if (expression === '') {
        return;
    }
    try {
        // Using Function constructor for evaluation – ensure the expression is a valid JS math expression
        const rawResult = Function('return ' + expression)();
        // Guard against division by zero or other invalid results
        if (rawResult === Infinity || rawResult === -Infinity || Number.isNaN(rawResult)) {
            expression = 'Error';
        } else {
            // Round to a reasonable precision to avoid floating‑point artefacts
            const rounded = Number.isInteger(rawResult) ? rawResult : Number(rawResult.toFixed(12));
            expression = rounded.toString();
        }
    } catch (e) {
        expression = 'Error';
    }
    updateDisplay();
}

// Clear the entire expression
function clearAll() {
    expression = '';
    updateDisplay();
}

// Delete the last character from the expression
function deleteLast() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

// Theme toggle – switches dark/light mode and persists the choice
function toggleTheme() {
    body.classList.toggle('dark-theme');
    const isDark = body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Central input router – maps keys/buttons to actions
function handleInput(key) {
    // Normalise key to lower case where appropriate
    const normalized = typeof key === 'string' ? key.toLowerCase() : key;

    // Numbers and decimal point
    if (/^[0-9]$/.test(normalized) || normalized === '.') {
        appendCharacter(normalized);
        return;
    }

    // Operators
    if (['+', '-', '*', '/'].includes(normalized)) {
        appendCharacter(normalized);
        return;
    }

    // Equals / Enter
    if (normalized === '=' || normalized === 'enter') {
        calculateResult();
        return;
    }

    // Clear (C / c / Escape)
    if (normalized === 'c' || normalized === 'escape') {
        clearAll();
        return;
    }

    // Delete / Backspace / ←
    if (normalized === 'backspace' || normalized === '←') {
        deleteLast();
        return;
    }

    // Theme toggle (t or theme)
    if (normalized === 't' || normalized === 'theme') {
        toggleTheme();
        return;
    }
    // Unrecognised key – ignore
}

// Attach click listeners to all calculator buttons
buttons.forEach(btn => {
    btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        if (key) {
            handleInput(key);
        }
    });
});

// Keyboard support
document.addEventListener('keydown', (e) => {
    const key = e.key;
    if (key === 'Enter') {
        handleInput('Enter');
    } else if (key === 'Backspace') {
        handleInput('Backspace');
    } else if (key === 'Escape') {
        handleInput('Escape');
    } else if (key === 't' || key === 'T') {
        handleInput('t');
    } else if (/[0-9\.]/.test(key)) {
        handleInput(key);
    } else if (/[+\-*/]/.test(key)) {
        handleInput(key);
    }
});

// Apply stored theme on initial load
(function applyStoredTheme() {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark') {
        body.classList.add('dark-theme');
    }
})();

// Export functions for potential unit testing
window.calculator = {
    updateDisplay,
    appendCharacter,
    calculateResult,
    clearAll,
    deleteLast,
    toggleTheme,
    handleInput,
    // expose state for testing (read‑only)
    getExpression: () => expression
};
