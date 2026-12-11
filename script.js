// ---------- Step 1: Get HTML elements ----------
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const errorMessage = document.getElementById("error-message");

const totalIncomeText = document.getElementById("total-income");
const totalExpenseText = document.getElementById("total-expense");
const balanceText = document.getElementById("balance");
const transactionList = document.getElementById("transaction-list");

// ---------- Step 2: Array to store all transactions ----------
let transactions = [];

// ---------- Step 3: LocalStorage functions ----------
function saveTransactions() {
  // LocalStorage only stores text, so we convert the array to a string
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function loadTransactions() {
  const savedData = localStorage.getItem("transactions");

  if (savedData !== null) {
    // Convert the text back into an array
    transactions = JSON.parse(savedData);
  }
}

// ---------- Step 4: Show money with the rupee symbol ----------
function formatMoney(number) {
  return `₹${number.toFixed(2)}`;
}

// ---------- Step 5: Update Total Income, Total Expenses, Balance ----------
function updateSummary() {
  let totalIncome = 0;
  let totalExpense = 0;

  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i].type === "income") {
      totalIncome = totalIncome + transactions[i].amount;
    } else {
      totalExpense = totalExpense + transactions[i].amount;
    }
  }

  const balance = totalIncome - totalExpense;

  totalIncomeText.textContent = formatMoney(totalIncome);
  totalExpenseText.textContent = formatMoney(totalExpense);
  balanceText.textContent = formatMoney(balance);

  // Balance is green if it is zero or more, red if it is negative
  if (balance >= 0) {
    balanceText.style.color = "green";
  } else {
    balanceText.style.color = "red";
  }
}

// ---------- Step 6: Show all transactions on the page ----------
function showTransactions() {
  // Clear the old list first
  transactionList.innerHTML = "";

  // If there are no transactions, show a message
  if (transactions.length === 0) {
    transactionList.innerHTML = "<p class='empty-message'>No transactions added yet.</p>";
    return;
  }

  // Loop from the last item to the first, so the newest is on top
  for (let i = transactions.length - 1; i >= 0; i--) {
    const t = transactions[i];

    // Create the list item
    const li = document.createElement("li");
    li.classList.add(t.type); // adds "income" or "expense" class

    // Left side: description, category, date
    const details = document.createElement("div");
    details.classList.add("details");

    const title = document.createElement("strong");
    title.textContent = t.description;

    const info = document.createElement("small");
    info.textContent = `${t.category} | ${t.date}`;

    details.appendChild(title);
    details.appendChild(document.createElement("br"));
    details.appendChild(info);

    // Right side: amount and delete button
    const rightSide = document.createElement("div");
    rightSide.classList.add("right-side");

    const amountText = document.createElement("span");
    if (t.type === "income") {
      amountText.textContent = `+${formatMoney(t.amount)}`;
      amountText.classList.add("amount-income");
    } else {
      amountText.textContent = `-${formatMoney(t.amount)}`;
      amountText.classList.add("amount-expense");
    }

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("delete-btn");
    deleteButton.addEventListener("click", function () {
      deleteTransaction(t.id);
    });

    rightSide.appendChild(amountText);
    rightSide.appendChild(deleteButton);

    // Put everything inside the list item
    li.appendChild(details);
    li.appendChild(rightSide);
    transactionList.appendChild(li);
  }
}

// ---------- Step 7: Delete a transaction ----------
function deleteTransaction(id) {
  const newList = [];

  // Keep every transaction except the one with this id
  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i].id !== id) {
      newList.push(transactions[i]);
    }
  }

  transactions = newList;

  saveTransactions();
  updateSummary();
  showTransactions();
}

// ---------- Step 8: Form validation ----------
// Returns an error message, or an empty string if everything is OK
function validateForm(description, amount, type, category, date) {
  if (description === "" || amount === "" || type === "" || category === "" || date === "") {
    return "Please fill in all the fields.";
  }

  if (Number(amount) <= 0) {
    return "Amount must be greater than zero.";
  }

  return "";
}

// ---------- Step 9: Add a transaction when the form is submitted ----------
form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from refreshing

  const description = descriptionInput.value.trim();
  const amount = amountInput.value;
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  const message = validateForm(description, amount, type, category, date);

  if (message !== "") {
    errorMessage.textContent = message;
    return; // stop here, do not add
  }

  errorMessage.textContent = "";

  // Create a transaction object
  const transaction = {
    id: Date.now(), // a unique number
    description: description,
    amount: Number(amount),
    type: type,
    category: category,
    date: date
  };

  transactions.push(transaction);

  saveTransactions();
  updateSummary();
  showTransactions();

  form.reset(); // clear the form
});

// ---------- Step 10: Run when the page opens ----------
loadTransactions();
updateSummary();
showTransactions();
