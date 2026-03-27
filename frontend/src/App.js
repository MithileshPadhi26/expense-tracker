import { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [filter, setFilter] = useState("All");  

  // Fetch all expenses
  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = () => {
    fetch("http://127.0.0.1:8000/api/expenses/")
      .then((res) => res.json())
      .then((data) => setExpenses(data));
  };

  // Add new expense
  const addExpense = () => {
    fetch("http://127.0.0.1:8000/api/expenses/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        amount,
        category,
      }),
    }).then(() => { 
      fetchExpenses();
      setTitle("");
      setAmount("");
      setCategory("");
    });
  };

  // Delete expense
  const deleteExpense = (id) => {
    fetch(`http://127.0.0.1:8000/api/expenses/${id}/`, {
      method: "DELETE",
    }).then(() => fetchExpenses());
  };

  const totalAmount = expenses.reduce((sum, expense) => {
  return sum + parseFloat(expense.amount);
}, 0);

const categoryData = {};

expenses.forEach((expense) => {
  if (!categoryData[expense.category]) {
    categoryData[expense.category] = 0;
  }
  categoryData[expense.category] += parseFloat(expense.amount);
});

const data = {
  labels: Object.keys(categoryData),
  datasets: [
    {
      label: "Expenses",
      data: Object.values(categoryData),
    },
  ],
};

  return (
  <div style={{ padding: "20px", fontFamily: "Arial", marginBottom: "30px" }}>
    <h1>Expense Tracker</h1>
    <h2>Total: ₹{totalAmount}</h2>
  <div style={{ width: "400px", margin: "20px auto" }}>
  <Pie data={data} />
</div>

<select onChange={(e) => setFilter(e.target.value)}>
  <option value="All">All</option>
  <option value="Lifestyle">Lifestyle</option>
  <option value="Fitness">Fitness</option>
</select>

    {/* FORM */}
    <div style={{ marginBottom: "20px" }}>
      <input
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ marginRight: "10px" }}
      />
      <input
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        style={{ marginRight: "10px" }}
      />
      <input
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        style={{ marginRight: "10px" }}
      />

      <button onClick={addExpense}>Add Expense</button>
    </div>

    <hr />

    {/* LIST */}
 {expenses
  .filter((expense) => {
    if (filter === "All") return true;
    return expense.category.toLowerCase().trim() === filter.toLowerCase().trim();
  })
  .map((expense) => (
    <div
      key={expense.id}
      style={{
        border: "1px solid #ccc",
        padding: "10px",
        marginTop: "10px",
        borderRadius: "5px",
      }}
    >
      <p>
        <strong>{expense.title}</strong> - ₹{expense.amount}
      </p>
      <button
        onClick={() => deleteExpense(expense.id)}
        style={{ background: "red", color: "white" }}
      >
        Delete
      </button>
    </div>
  ))}

  </div>
  );
}

export default App;