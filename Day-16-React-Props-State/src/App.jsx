import { useState } from 'react';

const DATA = [
  { id: 1, name: 'Aarav', dept: 'CSE', marks: 91 },
  { id: 2, name: 'Divya', dept: 'ECE', marks: 85 },
  { id: 3, name: 'Kiran', dept: 'IT', marks: 34 },
];

function StudentCard({ id, name, dept, marks }) {
  return (
    <div style={{ border: '1px solid #ccc', padding: 12, borderRadius: 8 }}>
      <strong>#{id} {name}</strong> — {dept} ({marks} marks)
    </div>
  );
}

export default function App() {
  const [count, setCount] = useState(0);
  const [m1, setM1] = useState(80);
  const [m2, setM2] = useState(75);
  const [m3, setM3] = useState(90);
  const [query, setQuery] = useState('');

  const total = Number(m1) + Number(m2) + Number(m3);
  const avg = (total / 3).toFixed(1);
  const status = Number(avg) >= 40 ? 'PASS' : 'FAIL';
  const filtered = DATA.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <main style={{ fontFamily: 'sans-serif', padding: 28, maxWidth: 700, margin: '0 auto' }}>
      <h1>Day 16 — Props & State</h1>

      <section>
        <h2>1. Counter</h2>
        <button onClick={() => setCount((c) => c - 1)}>-</button>
        <span style={{ margin: '0 14px' }}>{count}</span>
        <button onClick={() => setCount((c) => c + 1)}>+</button>
      </section>

      <section style={{ marginTop: 22 }}>
        <h2>2. Marks Calculator</h2>
        <input type="number" value={m1} onChange={(e) => setM1(e.target.value)} />
        <input type="number" value={m2} onChange={(e) => setM2(e.target.value)} style={{ marginLeft: 8 }} />
        <input type="number" value={m3} onChange={(e) => setM3(e.target.value)} style={{ marginLeft: 8 }} />
        <p>Total: <strong>{total}</strong> | Average: <strong>{avg}</strong> | Result: <strong>{status}</strong></p>
      </section>

      <section style={{ marginTop: 22 }}>
        <h2>3. Student Search</h2>
        <input placeholder="Search student..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
          {filtered.map((s) => <StudentCard key={s.id} {...s} />)}
        </div>
      </section>
    </main>
  );
}
