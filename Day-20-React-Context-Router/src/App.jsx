import { createContext, useContext, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';

const AuthContext = createContext(null);

function ProtectedRoute({ children }) {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/" replace />;
}

export default function App() {
  const [user, setUser] = useState(null);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      <main style={{ fontFamily: 'sans-serif', padding: 28 }}>
        <nav style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
          <Link to="/">Home</Link>
          <Link to="/student">Student Dashboard</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/about">About</Link>
          {user ? <button onClick={() => setUser(null)}>Logout ({user})</button>
                : <button onClick={() => setUser('Aarav')}>Login as Aarav</button>}
        </nav>

        <Routes>
          <Route path="/" element={<h1>Home — Click Login to access Student Dashboard</h1>} />
          <Route path="/student" element={<ProtectedRoute><h1>Protected Student Dashboard</h1></ProtectedRoute>} />
          <Route path="/courses" element={<h1>Courses: Java, Spring Boot, React</h1>} />
          <Route path="/about" element={<h1>About Wipro TalentNext Student Portal</h1>} />
        </Routes>
      </main>
    </AuthContext.Provider>
  );
}
