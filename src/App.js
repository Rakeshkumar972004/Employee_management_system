import React, { useState, useEffect } from "react";

const API_URL = "http://localhost:3001/employees";

function EmployeeForm({ employee, onSave, onCancel }) {
  const [name, setName] = useState(employee?.name || "");
  const [position, setPosition] = useState(employee?.position || "");
  const [salary, setSalary] = useState(employee?.salary || 0);
  const [experience, setExperience] = useState(employee?.experience || 0);
  const [increment, setIncrement] = useState(employee?.increment || 0);
  const [attendance, setAttendance] = useState(employee?.attendance || []);

  const [newMonth, setNewMonth] = useState("");
  const [newDays, setNewDays] = useState("");

  useEffect(() => {
    setName(employee?.name || "");
    setPosition(employee?.position || "");
    setSalary(employee?.salary || 0);
    setExperience(employee?.experience || 0);
    setIncrement(employee?.increment || 0);
    setAttendance(employee?.attendance || []);
    setNewMonth("");
    setNewDays("");
  }, [employee]);

  const addAttendanceEntry = () => {
    if (!newMonth || !newDays) return;
    if (attendance.some((a) => a.month === newMonth)) {
      alert("Attendance for this month already exists.");
      return;
    }
    setAttendance([...attendance, { month: newMonth, daysPresent: Number(newDays) }]);
    setNewMonth("");
    setNewDays("");
  };

  const removeAttendanceEntry = (month) => {
    setAttendance(attendance.filter((a) => a.month !== month));
  };

  const updateAttendanceDays = (month, days) => {
    setAttendance(
      attendance.map((a) => (a.month === month ? { ...a, daysPresent: Number(days) } : a))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !position) {
      alert("Name and Position are required");
      return;
    }
    onSave({
      ...employee,
      name,
      position,
      salary: Number(salary),
      experience: Number(experience),
      increment: Number(increment),
      attendance,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ marginBottom: 20, border: "1px solid #ddd", padding: 15, borderRadius: 8 }}
    >
      <div>
        <label>Name: </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ marginRight: 20 }}
        />
        <label>Position: </label>
        <input
          type="text"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          required
        />
      </div>

      <div style={{ marginTop: 10 }}>
        <label>Salary ($): </label>
        <input
          type="number"
          min={0}
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
          style={{ marginRight: 20, width: 100 }}
        />
        <label>Experience (years): </label>
        <input
          type="number"
          min={0}
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          style={{ marginRight: 20, width: 80 }}
        />
        <label>Increment (%): </label>
        <input
          type="number"
          min={0}
          value={increment}
          onChange={(e) => setIncrement(e.target.value)}
          style={{ width: 80 }}
        />
      </div>

      <div style={{ marginTop: 15 }}>
        <h4>Monthly Attendance</h4>
        {attendance.length === 0 && <p>No attendance records yet.</p>}
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={thStyle}>Month</th>
              <th style={thStyle}>Days Present</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map(({ month, daysPresent }) => (
              <tr key={month}>
                <td style={tdStyle}>{month}</td>
                <td style={tdStyle}>
                  <input
                    type="number"
                    min={0}
                    value={daysPresent}
                    onChange={(e) => updateAttendanceDays(month, e.target.value)}
                    style={{ width: 60 }}
                  />
                </td>
                <td style={tdStyle}>
                  <button type="button" onClick={() => removeAttendanceEntry(month)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            <tr>
              <td style={tdStyle}>
                <input
                  type="month"
                  value={newMonth}
                  onChange={(e) => setNewMonth(e.target.value)}
                  style={{ width: "100%" }}
                />
              </td>
              <td style={tdStyle}>
                <input
                  type="number"
                  min={0}
                  value={newDays}
                  onChange={(e) => setNewDays(e.target.value)}
                  style={{ width: 60 }}
                />
              </td>
              <td style={tdStyle}>
                <button type="button" onClick={addAttendanceEntry}>
                  Add
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 15 }}>
        <button type="submit" style={{ marginRight: 10 }}>
          Save
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

const thStyle = {
  borderBottom: "1px solid #ddd",
  padding: "8px",
  textAlign: "left",
};

const tdStyle = {
  borderBottom: "1px solid #eee",
  padding: "8px",
};

function App() {
  const [employees, setEmployees] = useState([]);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Failed to fetch employees");
      const data = await res.json();
      setEmployees(data);
      setError(null);
    } catch (err) {
      setError(err.message || "Error fetching employees");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleAdd = () => {
    setEditingEmployee({ attendance: [] });
  };

  const handleEdit = (emp) => {
    setEditingEmployee(emp);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete this employee?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete employee");
      setEmployees(employees.filter(e => e.id !== id));
    } catch (err) {
      alert(err.message || "Delete failed");
    }
  };

  const handleSave = async (employee) => {
    try {
      let res;
      if (employee.id) {
        // update
        res = await fetch(`${API_URL}/${employee.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(employee),
        });
      } else {
        // create
        res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(employee),
        });
      }
      if (!res.ok) throw new Error("Failed to save employee");
      const saved = await res.json();

      setEmployees((prev) => {
        if (employee.id) {
          return prev.map((e) => (e.id === saved.id ? saved : e));
        } else {
          return [...prev, saved];
        }
      });
      setEditingEmployee(null);
    } catch (err) {
      alert(err.message || "Save failed");
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "20px auto", fontFamily: "Arial, sans-serif" }}>
      <h2>Employee Management System</h2>
      <button onClick={handleAdd} style={{ marginBottom: 1}}>
        Add Employee
      </button>

      {loading && <p>Loading employees...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {editingEmployee ? (
        <EmployeeForm
          employee={editingEmployee}
          onSave={handleSave}
          onCancel={() => setEditingEmployee(null)}
        />
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Position</th>
              <th style={thStyle}>Salary</th>
              <th style={thStyle}>Experience (years)</th>
              <th style={thStyle}>Increment (%)</th>
              <th style={thStyle}>Attendance Records</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: 10, textAlign: "center" }}>
                  No employees found.
                </td>
              </tr>
            )}
            {employees.map(({ id, name, position, salary, experience, increment, attendance }) => (
              <tr key={id}>
                <td style={tdStyle}>{name}</td>
                <td style={tdStyle}>{position}</td>
                <td style={tdStyle}>${salary.toLocaleString()}</td>
                <td style={tdStyle}>{experience}</td>
                <td style={tdStyle}>{increment}%</td>
                <td style={tdStyle}>
                  {attendance.length === 0
                    ? "No attendance"
                    : attendance
                        .map((a) => `${a.month}: ${a.daysPresent} days`)
                        .join(", ")}
                </td>
                <td style={tdStyle}>
                  <button onClick={() => handleEdit({ id, name, position, salary, experience, increment, attendance })} style={{ marginRight: 5 }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
