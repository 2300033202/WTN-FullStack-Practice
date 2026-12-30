import { Injectable } from '@angular/core';

export interface Student { id: number; name: string; department: string; marks: number; }

@Injectable({ providedIn: 'root' })
export class StudentService {
  private students: Student[] = [
    { id: 1, name: 'Aarav Reddy', department: 'CSE', marks: 91 },
    { id: 2, name: 'Divya Sharma', department: 'ECE', marks: 88 },
  ];

  getStudents(): Student[] { return this.students; }
  getStudentById(id: number): Student | undefined { return this.students.find(s => s.id === id); }
  addStudent(s: Student) { this.students.push(s); }
  updateStudent(id: number, updated: Student) {
    this.students = this.students.map(s => (s.id === id ? updated : s));
  }
  deleteStudent(id: number) {
    this.students = this.students.filter(s => s.id !== id);
  }
}
