const previousOperandEl = document.getElementById('previous-operand');
const currentOperandEl = document.getElementById('current-operand');
const buttons = document.querySelectorAll('.btn');
const themeToggle = document.getElementById('theme-toggle');
const historyToggle = document.getElementById('history-toggle');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

let currentOperand = '0';
let previousOperand = '';
let operation = undefined;
let shouldResetScreen = false;
let history = [];

function updateDisplay() {
  currentOperandEl.textContent = currentOperand;
  previousOperandEl.textContent = previousOperand
    ? `${previousOperand} ${operatorSymbol(operation)}`
    : '';
}

function operatorSymbol(op) {
  switch (op) {
    case '/': return '÷';
    case '*': return '×';
    case '-': return '−';
    case '+': return '+';
    case '%': return '%';
    default: return '';
  }
}

function appendNumber(number) {
  if (number === '.' && currentOperand.includes('.')) return;
  if (shouldResetScreen) {
    currentOperand = '';
    shouldResetScreen = false;
  }
  if (currentOperand === '0' && number !== '.') {
    currentOperand = number;
  } else {
    currentOperand += number;
  }
}

function chooseOperation(op) {
  if (currentOperand === '') return;
  if (previousOperand !== '') {
    compute();
  }
  operation = op;
  previousOperand = currentOperand;
  shouldResetScreen = true;
}

function compute() {
  let result;
  const prev = parseFloat(previousOperand);
  const current = parseFloat(currentOperand);
  if (isNaN(prev) || isNaN(current)) return;

  switch (operation) {
    case '+':
      result = prev + current;
      break;
    case '-':
      result = prev - current;
      break;
    case '*':
      result = prev * current;
      break;
    case '/':
      result = current === 0 ? 'Error' : prev / current;
      break;
    case '%':
      result = prev % current;
      break;
    default:
      return;
  }

  const expression = `${previousOperand} ${operatorSymbol(operation)} ${currentOperand}`;
  addToHistory(expression, result);

  currentOperand = result.toString();
  operation = undefined;
  previousOperand = '';
  shouldResetScreen = true;
}

function sqrtOperation() {
  const current = parseFloat(currentOperand);
  if (isNaN(current) || current < 0) {
    currentOperand = 'Error';
  } else {
    const result = Math.sqrt(current);
    addToHistory(`√${currentOperand}`, result);
    currentOperand = result.toString();
  }
  shouldResetScreen = true;
}

function clearAll() {
  currentOperand = '0';
  previousOperand = '';
  operation = undefined;
}

function deleteLast() {
  if (currentOperand.length === 1) {
    currentOperand = '0';
  } else {
    currentOperand = currentOperand.slice(0, -1);
  }
}

// History management
function addToHistory(expression, result) {
  history.unshift({ expression, result });
  if (history.length > 20) history.pop();
  renderHistory();
}

function renderHistory() {
  if (history.length === 0) {
    historyList.innerHTML = '<p class="empty-history">No calculations yet</p>';
    return;
  }
  historyList.innerHTML = history.map(item => `
    <div class="history-item" data-result="${item.result}">
      <div class="history-expr">${item.expression}</div>
      <div class="history-result">${item.result}</div>
    </div>
  `).join('');

  document.querySelectorAll('.history-item').forEach(item => {
    item.addEventListener('click', () => {
      currentOperand = item.dataset.result;
      shouldResetScreen = true;
      updateDisplay();
    });
  });
}

clearHistoryBtn.addEventListener('click', () => {
  history = [];
  renderHistory();
});

historyToggle.addEventListener('click', () => {
  historyPanel.classList.toggle('active');
});

// Theme toggle
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light');
  themeToggle.textContent = document.body.classList.contains('light') ? '☀️' : '🌙';
});

// Button events
buttons.forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.number !== undefined) {
      appendNumber(button.dataset.number);
    } else if (button.dataset.action === 'operator') {
      chooseOperation(button.dataset.value);
    } else if (button.dataset.action === 'equals') {
      compute();
    } else if (button.dataset.action === 'clear') {
      clearAll();
    } else if (button.dataset.action === 'delete') {
      deleteLast();
    } else if (button.dataset.action === 'sqrt') {
      sqrtOperation();
    }
    updateDisplay();
  });
});

// Keyboard support
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
  if (e.key === '.') appendNumber('.');
  if (e.key === '+' || e.key === '-') chooseOperation(e.key);
  if (e.key === '*' || e.key === '/' || e.key === '%') chooseOperation(e.key);
  if (e.key === 'Enter' || e.key === '=') compute();
  if (e.key === 'Backspace') deleteLast();
  if (e.key === 'Escape') clearAll();
  updateDisplay();
});

updateDisplay();
