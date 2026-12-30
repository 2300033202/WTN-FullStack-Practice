import { useState } from 'react';

const STUDENTS = [
  { id: 1, name: 'Aarav Reddy', department: 'CSE', marks: 91 },
  { id: 2, name: 'Divya Sharma', department: 'ECE', marks: 88 },
  { id: 3, name: 'Kiran Rao', department: 'IT', marks: 79 },
  { id: 4, name: 'Meera Nair', department: 'CSE', marks: 95 },
  { id: 5, name: 'Surya Teja', department: 'MECH', marks: 84 },
];

function Header() {
  return <header style={{ borderBottom: '2px solid #1F2A5C', paddingBottom: 10 }}><h1>Student Portal</h1></header>;
}

function Footer() {
  return <footer style={{ marginTop: 28, color: '#666' }}>Wipro TalentNext — Day 15 Components</footer>;
}

function StudentCard({ student, onSelect }) {
  return (
    <div onClick={() => onSelect(student)} style={{ border: '1px solid #ccc', padding: 14, borderRadius: 10, cursor: 'pointer' }}>
      <h3>{student.name}</h3>
      <p>{student.department} · Marks: {student.marks}</p>
    </div>
  );
}

function StudentList({ students, onSelect }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 16 }}>
      {students.map((s) => <StudentCard key={s.id} student={s} onSelect={onSelect} />)}
    </div>
  );
}

function StudentDetails({ student }) {
  if (!student) return <p>Click a student card to view details.</p>;
  return (
    <div style={{ marginTop: 20, padding: 16, background: '#f2f6f3', borderRadius: 10 }}>
      <h3>Details: {student.name}</h3>
      <p>ID: {student.id} | Department: {student.department} | Marks: {student.marks}</p>
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState(STUDENTS[0]);
  return (
    <main style={{ fontFamily: 'sans-serif', padding: 28, maxWidth: 900, margin: '0 auto' }}>
      <Header />
      <StudentList students={STUDENTS} onSelect={setSelected} />
      <StudentDetails student={selected} />
      <Footer />
    </main>
  );
}
