
const money = value =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(Number(value || 0));

const $ = id => document.getElementById(id);

// THEME SWITCHER
const themeButton = $('themeToggle');

let currentTheme =
    localStorage.getItem('paisapilot-theme') || 'colorful';

function applyTheme() {
  document.body.dataset.theme = currentTheme;

  if (themeButton) {
    themeButton.textContent =
        currentTheme === 'colorful'
            ? '🌙 Dark Theme'
            : '🌈 Colourful Theme';
  }
}

if (themeButton) {
  themeButton.addEventListener('click', () => {
    currentTheme =
        currentTheme === 'colorful' ? 'dark' : 'colorful';

    localStorage.setItem('paisapilot-theme', currentTheme);
    applyTheme();
  });
}

applyTheme();

// DATE
$('today').textContent = new Date().toLocaleDateString('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});

$('date').value = new Date().toISOString().slice(0, 10);

// LOAD TRANSACTIONS
async function loadTransactions() {
  const body = $('transactions');

  body.innerHTML =
      '<tr><td colspan="6" class="empty">Loading...</td></tr>';

  try {
    const response = await fetch('/api/transactions');

    if (!response.ok) {
      throw new Error('Could not load transactions');
    }

    const items = await response.json();

    const income = items
        .filter(x => x.type === 'INCOME')
        .reduce((s, x) => s + Number(x.amount), 0);

    const expenses = items
        .filter(x => x.type === 'EXPENSE')
        .reduce((s, x) => s + Number(x.amount), 0);

    $('income').textContent = money(income);
    $('expenses').textContent = money(expenses);
    $('balance').textContent = money(income - expenses);

    items.sort((a, b) =>
        b.date.localeCompare(a.date) || b.id - a.id
    );

    if (!items.length) {
      body.innerHTML =
          '<tr><td colspan="6" class="empty">No transactions yet. Add your first one above.</td></tr>';
      return;
    }

    body.innerHTML = items.map(x => `
            <tr>
                <td><strong>${escapeHtml(x.description)}</strong></td>
                <td>${escapeHtml(x.category || '—')}</td>
                <td>${escapeHtml(x.date)}</td>
                <td>
                    <span class="type-pill">
                        ${x.type === 'INCOME' ? 'Income' : 'Expense'}
                    </span>
                </td>
                <td class="right ${x.type === 'INCOME' ? 'amount-income' : 'amount-expense'}">
                    ${x.type === 'INCOME' ? '+' : '−'}${money(x.amount)}
                </td>
                <td>
                    <button class="delete" data-id="${x.id}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join('');

  } catch (error) {
    console.error('Transaction loading error:', error);

    body.innerHTML =
        '<tr><td colspan="6" class="empty">Unable to load transactions. Check the server.</td></tr>';
  }
}

// HTML SAFETY
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

// ADD TRANSACTION
$('transactionForm').addEventListener('submit', async event => {
  event.preventDefault();

  const feedback = $('feedback');

  feedback.className = 'feedback';
  feedback.textContent = 'Saving...';

  const payload = {
    description: $('description').value.trim(),
    amount: Number($('amount').value),
    type: $('type').value,
    category: $('category').value.trim(),
    date: $('date').value
  };

  try {
    const response = await fetch('/api/transactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const problem = await response.json().catch(() => ({}));
      throw new Error(
          problem.message || 'Please check the transaction details.'
      );
    }

    $('transactionForm').reset();

    $('date').value = new Date().toISOString().slice(0, 10);

    feedback.textContent = 'Transaction saved successfully.';

    await loadTransactions();

  } catch (error) {
    console.error('Save error:', error);

    feedback.className = 'feedback error';
    feedback.textContent =
        error.message || 'Could not save transaction.';
  }
});

// DELETE TRANSACTION
$('transactions').addEventListener('click', async event => {
  const button = event.target.closest('[data-id]');

  if (!button) return;

  if (!confirm('Delete this transaction?')) return;

  try {
    const response = await fetch(
        `/api/transactions/${button.dataset.id}`,
        { method: 'DELETE' }
    );

    if (!response.ok) {
      throw new Error('Delete failed');
    }

    await loadTransactions();

  } catch (error) {
    console.error('Delete error:', error);
    alert('Could not delete this transaction.');
  }
});

// REFRESH
$('refresh').addEventListener('click', loadTransactions);

// INITIAL LOAD
loadTransactions();
