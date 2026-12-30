import { useState } from 'react';

function Welcome({ student }) {
  return (
    <div style={{ padding: 20, border: '1px solid #1F2A5C', borderRadius: 12, maxWidth: 420 }}>
      <h2>Welcome, {student.name}!</h2>
      <p><strong>ID:</strong> {student.id}</p>
      <p><strong>Department:</strong> {student.department}</p>
      <p><strong>Marks:</strong> {student.marks}</p>
    </div>
  );
}

export default function App() {
  const [student] = useState({ id: 101, name: 'Aarav Reddy', department: 'CSE', marks: 91 });
  return (
    <main style={{ fontFamily: 'sans-serif', padding: 32 }}>
      <h1>Day 14 — React + Vite Student Portal</h1>
      <Welcome student={student} />
    </main>
  );
}
