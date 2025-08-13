const expressionField = document.getElementById('expressions');
const resultField = document.getElementById('result');
const buttons = document.querySelectorAll('.buttons button');
const historyList = document.getElementById('history-list');
const backspaceBtns = document.querySelectorAll(".backspace-btn");
const historyPanel = document.getElementById("history-panel");

let currentExpression = '';
let history = JSON.parse(localStorage.getItem('calcHistory')) || [];

/* ----- Helpers for scientific math ----- */
function degToRad(deg) { return deg * (Math.PI / 180); }
function sinDeg(x) { return Math.sin(degToRad(x)); }
function cosDeg(x) { return Math.cos(degToRad(x)); }
function tanDeg(x) { return Math.tan(degToRad(x)); }
if (!Math.log10) Math.log10 = function (x) { return Math.log(x) / Math.LN10; };

/* ----- History rendering ----- */
function updateHistory() {
    historyList.innerHTML = '';
    if (history.length === 0) {
        historyList.innerHTML = '<li>No calculations yet</li>';
    } else {
        history.forEach((item, index) => {
            const li = document.createElement('li');

            const textSpan = document.createElement('span');
            textSpan.textContent = item;
            li.appendChild(textSpan);

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '❌';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteHistory(index);
            });
            li.appendChild(deleteBtn);

            historyList.appendChild(li);
        });
    }
    localStorage.setItem('calcHistory', JSON.stringify(history));
}

function deleteHistory(index) {
    history.splice(index, 1);
    updateHistory();
}

/* ----- Build/evaluate expression ----- */
function buildEvalExpression(expr) {
    // Handle %: replace x% with (x/100)
    expr = expr.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

    return expr
        .replace(/÷/g, '/')
        .replace(/×/g, '*')
        .replace(/π/g, `${Math.PI}`)
        .replace(/√\(/g, 'Math.sqrt(')
        .replace(/\^/g, '**')
        .replace(/sin\(/g, 'sinDeg(')
        .replace(/cos\(/g, 'cosDeg(')
        .replace(/tan\(/g, 'tanDeg(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/exp\(/g, 'Math.exp(')
        .replace(/abs\(/g, 'Math.abs(');
}

/* ----- Button clicks ----- */
buttons.forEach(btn => {
    btn.addEventListener('click', () => {
        const value = btn.textContent;

        if (value === '=') {
            try {
                const evalExpression = buildEvalExpression(currentExpression);
                const evalResult = eval(evalExpression);
                resultField.textContent = evalResult;
                history.push(`${currentExpression} = ${evalResult}`);
                updateHistory();
            } catch (e) {
                console.error(e);
                resultField.textContent = 'Error';
            }
        } else if (value === 'C') {
            currentExpression = '';
            expressionField.value = '';
            resultField.textContent = '';
        } else if (value !== '⌫') {
            // Functions that add '(' automatically
            if (['sin', 'cos', 'tan', 'log', 'ln', 'exp', 'abs'].includes(value)) {
                currentExpression += value + '(';
            } else if (value === '√') {
                currentExpression += '√(';
            } else {
                currentExpression += value;
            }
            expressionField.value = currentExpression;
        }
    });
});

/* ----- Backspace buttons ----- */
backspaceBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        currentExpression = currentExpression.slice(0, -1);
        expressionField.value = currentExpression;
    });
});

/* ----- Clear History ----- */
document.getElementById('clear-history').addEventListener('click', (e) => {
    e.stopPropagation();
    history = [];
    updateHistory();
});

/* ----- Toggle History Panel ----- */
document.getElementById("toggle-history").addEventListener("click", () => {
    historyPanel.classList.toggle("show");
});

/* Close history when clicking outside */
document.addEventListener("click", (e) => {
    if (!historyPanel.contains(e.target) && !e.target.closest("#toggle-history")) {
        historyPanel.classList.remove("show");
    }
});

/* ----- Toggle Scientific Mode ----- */
document.getElementById("toggle-scientific").addEventListener("click", () => {
    document.querySelector(".scientific-mode").classList.toggle("hidden");
});

/* ----- Theme Toggle ----- */
document.addEventListener("DOMContentLoaded", () => {
    const themeBtn = document.getElementById("theme-toggle");
    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        themeBtn.textContent = document.body.classList.contains("dark")
            ? "☀️ Light Mode"
            : "🌙 Dark Mode";
    });
});

/* ----- Keyboard input ----- */
document.addEventListener('keydown', (event) => {
    const key = event.key;

    if (!isNaN(key) || ['+', '-', '*', '/', '.', '(', ')', '%'].includes(key)) {
        currentExpression += key;
        expressionField.value = currentExpression;
    } else if (key === 'Enter') {
        try {
            const evalExpression = buildEvalExpression(currentExpression);
            const evalResult = eval(evalExpression);
            resultField.textContent = evalResult;
            history.push(`${currentExpression} = ${evalResult}`);
            updateHistory();
        } catch (e) {
            console.error(e);
            resultField.textContent = 'Error';
        }
    } else if (key === 'Backspace') {
        currentExpression = currentExpression.slice(0, -1);
        expressionField.value = currentExpression;
    } else if (key === 'Escape') {
        currentExpression = '';
        expressionField.value = '';
        resultField.textContent = '';
    }
});

updateHistory();
