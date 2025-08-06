const express = require("express");
const cors = require("cors");
const fs = require("fs-extra");
const path = require("path");

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, "db.json");

app.use(cors());
app.use(express.json());

async function readDB() {
  const data = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(data);
}

async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

// Get all employees
app.get("/employees", async (req, res) => {
  try {
    const db = await readDB();
    res.json(db.employees);
  } catch (error) {
    res.status(500).json({ error: "Failed to read employees" });
  }
});

// Get employee by ID
app.get("/employees/:id", async (req, res) => {
  try {
    const db = await readDB();
    const employee = db.employees.find(e => e.id === parseInt(req.params.id));
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ error: "Failed to read employee" });
  }
});

// Add employee
app.post("/employees", async (req, res) => {
  try {
    const db = await readDB();
    const newEmployee = req.body;
    newEmployee.id = db.employees.length
      ? Math.max(...db.employees.map(e => e.id)) + 1
      : 1;
    db.employees.push(newEmployee);
    await writeDB(db);
    res.status(201).json(newEmployee);
  } catch (error) {
    res.status(500).json({ error: "Failed to add employee" });
  }
});

// Update employee
app.put("/employees/:id", async (req, res) => {
  try {
    const db = await readDB();
    const id = parseInt(req.params.id);
    const index = db.employees.findIndex(e => e.id === id);
    if (index === -1) return res.status(404).json({ error: "Employee not found" });

    db.employees[index] = { ...db.employees[index], ...req.body, id };
    await writeDB(db);
    res.json(db.employees[index]);
  } catch (error) {
    res.status(500).json({ error: "Failed to update employee" });
  }
});

// Delete employee
app.delete("/employees/:id", async (req, res) => {
  try {
    const db = await readDB();
    const id = parseInt(req.params.id);
    const filtered = db.employees.filter(e => e.id !== id);
    if (filtered.length === db.employees.length)
      return res.status(404).json({ error: "Employee not found" });

    db.employees = filtered;
    await writeDB(db);
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete employee" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
