import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface StudentInfo { id: number; name: string; dept: string; marks: number; }

@Component({
  selector: 'app-student-card',
  standalone: true,
  template: `
    <div (click)="selected.emit(student)" style="border:1px solid #1F2A5C;padding:12px;margin:8px;cursor:pointer;">
      <strong>{{ student.name }}</strong> ({{ student.dept }}) — {{ student.marks }} marks
    </div>
  `
})
export class StudentCardComponent {
  @Input({ required: true }) student!: StudentInfo;
  @Output() selected = new EventEmitter<StudentInfo>();
}

@Component({
  selector: 'app-parent-students',
  standalone: true,
  imports: [StudentCardComponent],
  template: `
    <h2>Day 28 — Parent & Child Communication</h2>
    @for (s of students; track s.id) {
      <app-student-card [student]="s" (selected)="onSelect($event)" />
    }
    @if (active) { <p>Selected from child: <strong>{{ active.name }}</strong></p> }
  `
})
export class ParentStudentsComponent {
  active: StudentInfo | null = null;
  students: StudentInfo[] = [
    { id: 1, name: 'Aarav', dept: 'CSE', marks: 91 },
    { id: 2, name: 'Divya', dept: 'ECE', marks: 88 },
  ];
  onSelect(student: StudentInfo) { this.active = student; }
}
