import { useRef, useState } from 'react';

export default function App() {
  const [form, setForm] = useState({ name: '', roll: '', email: '', department: 'CSE', gender: 'Female' });
  const nickRef = useRef(null); // Uncontrolled input example
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Student Name is required.');
    if (!/^[A-Za-z0-9]{4,12}$/.test(form.roll)) return setError('Roll Number must be 4-12 letters/digits.');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email address.');
    setError('');
    setSubmitted({ ...form, nickname: nickRef.current.value });
  };

  return (
    <main style={{ fontFamily: 'sans-serif', padding: 28, maxWidth: 520, margin: '0 auto' }}>
      <h1>Day 18 — Student Registration Form</h1>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10 }}>
        <input placeholder="Student Name (controlled)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Roll Number e.g. 23CSE101" value={form.roll} onChange={(e) => setForm({ ...form, roll: e.target.value })} />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
          <option>CSE</option><option>ECE</option><option>IT</option>
        </select>
        <div>
          <label><input type="radio" name="gender" checked={form.gender === 'Female'} onChange={() => setForm({ ...form, gender: 'Female' })} /> Female</label>
          <label style={{ marginLeft: 12 }}><input type="radio" name="gender" checked={form.gender === 'Male'} onChange={() => setForm({ ...form, gender: 'Male' })} /> Male</label>
        </div>
        <input ref={nickRef} placeholder="Preferred Name (uncontrolled ref)" />
        <button type="submit">Register Student</button>
      </form>
      {submitted && <pre style={{ background: '#f2f6f3', padding: 12 }}>{JSON.stringify(submitted, null, 2)}</pre>}
    </main>
  );
}
