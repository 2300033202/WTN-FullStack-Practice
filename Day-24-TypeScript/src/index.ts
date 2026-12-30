// Day 24: TypeScript Fundamentals — variables, types, arrays, functions, loops, classes, inheritance, interfaces

interface Identifiable {
  id: number;
  getSummary(): string;
}

class Student implements Identifiable {
  constructor(
    public id: number,
    public name: string,
    public department: string,
    public marks: number
  ) {}

  isPassed(): boolean {
    return this.marks >= 40;
  }

  getSummary(): string {
    return `#${this.id} ${this.name} (${this.department}) - ${this.marks} [${this.isPassed() ? 'PASS' : 'FAIL'}]`;
  }
}

class GraduateStudent extends Student {
  constructor(id: number, name: string, department: string, marks: number, public thesis: string) {
    super(id, name, department, marks);
  }

  override getSummary(): string {
    return `${super.getSummary()} | Thesis: ${this.thesis}`;
  }
}

const students: Student[] = [
  new Student(1, 'Aarav Reddy', 'CSE', 91),
  new Student(2, 'Divya Sharma', 'ECE', 88),
  new GraduateStudent(3, 'Kiran Rao', 'IT', 95, 'Microservices Resilience'),
];

for (const s of students) {
  console.log(s.getSummary());
}
