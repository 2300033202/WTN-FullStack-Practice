import { useEffect } from 'react';

function withLogger(WrappedComponent, label) {
  return function LoggedComponent(props) {
    useEffect(() => {
      console.log(`[withLogger] Rendered: ${label}`);
    }, []);
    return <WrappedComponent {...props} />;
  };
}

function StudentListBase({ items }) {
  return <ul>{items.map((s) => <li key={s}>{s}</li>)}</ul>;
}

function CourseListBase({ items }) {
  return <ul>{items.map((c) => <li key={c}>{c}</li>)}</ul>;
}

const StudentList = withLogger(StudentListBase, 'StudentList');
const CourseList = withLogger(CourseListBase, 'CourseList');

function DataProvider({ render }) {
  const highlights = ['Java 21', 'Spring Boot 4', 'React 18'];
  return render(highlights);
}

export default function App() {
  return (
    <main style={{ fontFamily: 'sans-serif', padding: 28 }}>
      <h1>Day 19 — Higher Order Components & Render Props</h1>
      <h2>HOC: withLogger(StudentList & CourseList)</h2>
      <StudentList items={['Aarav', 'Divya', 'Kiran']} />
      <CourseList items={['Spring REST', 'Microservices', 'Kafka']} />
      <h2>Render Props</h2>
      <DataProvider render={(data) => <p>Tech tags: {data.join(' · ')}</p>} />
    </main>
  );
}
