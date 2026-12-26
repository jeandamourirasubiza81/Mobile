
const START_BALANCE = 50000;

let balance = START_BALANCE;
let transactions = [];

const balanceElement = document.getElementById('balance');
const transactionsElement = document.getElementById('transactions');
const messageElement = document.getElementById('message');

const depositSection = document.getElementById('depositSection');
const sendSection = document.getElementById('sendSection');

const depositForm = document.getElementById('depositForm');
const sendForm = document.getElementById('sendForm');

// Gusoma amakuru yari yarabitswe muri browser
try {
  const savedData = JSON.parse(
    localStorage.getItem('moneyConnectDemo')
  );

  if (
    savedData &&
    Number.isSafeInteger(savedData.balance) &&
    savedData.balance >= 0 &&
    Array.isArray(savedData.transactions)
  ) {
    balance = savedData.balance;
    transactions = savedData.transactions;
  }
} catch {
  balance = START_BALANCE;
  transactions = [];
}

// Kubika balance n'amateka
function saveData() {
  localStorage.setItem(
    'moneyConnectDemo',
    JSON.stringify({ balance, transactions })
  );
}

// Kwerekana balance
function renderBalance() {
  balanceElement.textContent =
    balance.toLocaleString('en-US') + ' RWF';
}

// Kwerekana amateka y'ibikorwa
function renderTransactions() {
  transactionsElement.replaceChildren();

  if (transactions.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'Nta gikorwa kirakorwa.';
    transactionsElement.appendChild(empty);
    return;
  }

  transactions.forEach((transaction) => {
    const item = document.createElement('div');
    item.className = 'transaction';

    const details = document.createElement('div');
    const title = document.createElement('strong');
    const description = document.createElement('p');
    const date = document.createElement('small');

    title.textContent = transaction.type;
    description.textContent = transaction.description;
    date.textContent = transaction.date;

    details.append(title, description, date);

    const amount = document.createElement('strong');
    amount.className =
      transaction.direction === 'in' ? 'deposit' : 'sent';

    const sign = transaction.direction === 'in' ? '+' : '-';

    amount.textContent =
      sign + transaction.amount.toLocaleString('en-US') + ' RWF';

    item.append(details, amount);
    transactionsElement.appendChild(item);
  });
}

// Kuvugurura amakuru agaragara
function updateUI() {
  renderBalance();
  renderTransactions();
  saveData();
}

// Kongeramo igikorwa mu mateka
function addTransaction(type, description, amount, direction) {
  transactions.unshift({
    type,
    description,
    amount,
    direction,
    date: new Date().toLocaleString()
  });

  // Kugumana ibikorwa 50 bya nyuma
  transactions = transactions.slice(0, 50);
}

// Kwerekana ubutumwa
function showMessage(text, type) {
  messageElement.textContent = text;
  messageElement.className = 'message ' + type;
}

// Guhitamo igice cyo gukoresha
document.getElementById('showDeposit').addEventListener('click', () => {
  depositSection.hidden = false;
  sendSection.hidden = true;
  messageElement.textContent = '';

  depositSection.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
});

document.getElementById('showSend').addEventListener('click', () => {
  sendSection.hidden = false;
  depositSection.hidden = true;
  messageElement.textContent = '';

  sendSection.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
});

// Gushyiramo amafaranga ya demo
depositForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const amount = Number(
    document.getElementById('depositAmount').value
  );

  const network = document.getElementById('depositNetwork').value;

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    showMessage('Andika amafaranga yuzuye arenze zeru.', 'error');
    return;
  }

  if (balance + amount > Number.MAX_SAFE_INTEGER) {
    showMessage('Aya mafaranga ni menshi cyane kuri demo.', 'error');
    return;
  }

  balance += amount;

  addTransaction(
    'Gushyiramo',
    network + ' — amafaranga ya demo',
    amount,
    'in'
  );

  updateUI();
  depositForm.reset();

  showMessage(
    'Demo: Wongeyeho ' + amount.toLocaleString('en-US') +
    ' RWF. Nta mafaranga nyayo yishyuwe.',
    'success'
  );
});

// Kohereza amafaranga ya demo
sendForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const phone = document.getElementById('phone').value.trim();
  const amount = Number(
    document.getElementById('sendAmount').value
  );

  const network = document.getElementById('sendNetwork').value;

  if (!/^07\d{8}$/.test(phone)) {
    showMessage(
      'Andika nimero ya demo itangira na 07 kandi ifite imibare 10.',
      'error'
    );
    return;
  }

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    showMessage('Andika amafaranga yuzuye arenze zeru.', 'error');
    return;
  }

  if (amount > balance) {
    showMessage(
      'Amafaranga ufite muri demo ntabwo ahagije.',
      'error'
    );
    return;
  }

  balance -= amount;

  addTransaction(
    'Kohereza',
    network + ' — ' + phone + ' (demo)',
    amount,
    'out'
  );

  updateUI();
  sendForm.reset();

  showMessage(
    'Demo gusa: ' + amount.toLocaleString('en-US') +
    ' RWF yakuwe kuri balance ya demo. Nta mafaranga nyayo yoherejwe.',
    'success'
  );
});

// Gusubiza demo ku mafaranga yatangiranye
document.getElementById('resetDemo').addEventListener('click', () => {
  const confirmed = confirm(
    'Urashaka gusiba amateka no gusubiza demo kuri 50,000 RWF?'
  );

  if (!confirmed) return;

  balance = START_BALANCE;
  transactions = [];

  updateUI();

  depositForm.reset();
  sendForm.reset();

  showMessage('Demo yasubijwe ku ntangiriro.', 'success');
});

// Gutangiza application
updateUI();
