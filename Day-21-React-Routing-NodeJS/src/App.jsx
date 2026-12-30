import { Link, Outlet, Route, Routes, useParams } from 'react-router-dom';

const STUDENTS = [
  { id: '1', name: 'Aarav Reddy', dept: 'CSE', marks: 91 },
  { id: '2', name: 'Divya Sharma', dept: 'ECE', marks: 88 },
];

function StudentsLayout() {
  return (
    <div>
      <h2>Students Directory (Nested Layout)</h2>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        {STUDENTS.map((s) => <Link key={s.id} to={`/students/${s.id}`}>{s.name}</Link>)}
      </div>
      <Outlet />
    </div>
  );
}

function StudentDetail() {
  const { id } = useParams();
  const s = STUDENTS.find((x) => x.id === id);
  if (!s) return <p>Student #{id} not found.</p>;
  return <p><strong>{s.name}</strong> — {s.dept} ({s.marks} marks)</p>;
}

export default function App() {
  return (
    <main style={{ fontFamily: 'sans-serif', padding: 28 }}>
      <h1>Day 21 — Nested & Dynamic Routing + Node.js Server</h1>
      <nav style={{ marginBottom: 16 }}><Link to="/students">Open Students</Link></nav>
      <Routes>
        <Route path="/" element={<p>Click "Open Students" to inspect nested & dynamic routing.</p>} />
        <Route path="/students" element={<StudentsLayout />}>
          <Route index element={<p>Pick a student above.</p>} />
          <Route path=":id" element={<StudentDetail />} />
        </Route>
      </Routes>
    </main>
  );
}
