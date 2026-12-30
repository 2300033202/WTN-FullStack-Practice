import { useEffect, useRef, useState } from 'react';

export default function App() {
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  const [text, setText] = useState('');
  const [logs, setLogs] = useState([]);

  // Equivalent to componentDidMount + componentWillUnmount
  useEffect(() => {
    setLogs((prev) => [...prev, 'Mounted (componentDidMount)']);
    return () => console.log('Unmounted (componentWillUnmount)');
  }, []);

  // Equivalent to componentDidUpdate when text changes
  useEffect(() => {
    if (text) setLogs((prev) => [...prev, `Updated text -> "${text}" (componentDidUpdate)`]);
  }, [text]);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`useRef value: ${inputRef.current.value}`);
  };

  return (
    <main ref={boxRef} style={{ fontFamily: 'sans-serif', padding: 28, maxWidth: 620, margin: '0 auto' }}>
      <h1>Day 17 — Events, useRef & useEffect Lifecycle</h1>
      <form onSubmit={handleSubmit}>
        <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type student note..." />
        <button type="button" onClick={() => inputRef.current.focus()} style={{ marginLeft: 8 }}>Focus Input</button>
        <button type="submit" style={{ marginLeft: 8 }}>Submit</button>
      </form>
      <ul>{logs.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </main>
  );
}
