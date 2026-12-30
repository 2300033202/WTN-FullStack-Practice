import { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:8091/students';

export default function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ studentName: '', department: 'CSE', email: '', marks: 85 });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(API);
      setStudents(res.data || []);
    } catch {
      setError('Cannot reach Spring Boot Student API on port 8091. Start Day-01 first.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, { ...form, marks: Number(form.marks) });
      } else {
        await axios.post(API, { ...form, marks: Number(form.marks) });
      }
      setForm({ studentName: '', department: 'CSE', email: '', marks: 85 });
      setEditingId(null);
      load();
    } catch {
      setError('Failed to save student.');
    }
  };

  const handleDelete = async (id) => {
    await axios.delete(`${API}/${id}`);
    load();
  };

  const filtered = students.filter((s) =>
    (s.studentName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main style={{ fontFamily: 'sans-serif', padding: 28, maxWidth: 760, margin: '0 auto' }}>
      <h1>Day 22 — React + Spring Boot CRUD Integration</h1>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        <input placeholder="Name" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} required />
        <input placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input type="number" placeholder="Marks" value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} required />
        <button type="submit">{editingId ? 'Update' : 'Register'}</button>
      </form>

      <input placeholder="Search student..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ marginBottom: 14 }} />

      {loading ? <p>Loading students...</p> : (
        <ul>
          {filtered.map((s) => (
            <li key={s.studentId} style={{ marginBottom: 8 }}>
              <strong>{s.studentName}</strong> ({s.department}) — {s.marks} marks
              <button onClick={() => { setEditingId(s.studentId); setForm(s); }} style={{ marginLeft: 8 }}>Edit</button>
              <button onClick={() => handleDelete(s.studentId)} style={{ marginLeft: 6 }}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
