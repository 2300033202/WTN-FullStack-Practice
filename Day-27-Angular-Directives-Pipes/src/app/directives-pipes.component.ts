import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-directives-pipes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Day 27 — Angular Directives & Pipes</h2>
    <select [(ngModel)]="selectedDept">
      <option value="">All Departments</option>
      <option value="CSE">CSE</option>
      <option value="ECE">ECE</option>
    </select>

    @if (filteredStudents.length === 0) {
      <p>No students found.</p>
    } @else {
      <ul>
        @for (s of filteredStudents; track s.id) {
          <li [ngClass]="{ 'pass': s.marks >= 40 }" [ngStyle]="{ 'font-weight': s.marks > 85 ? 'bold' : 'normal' }">
            {{ s.name | uppercase }} ({{ s.dept | lowercase }}) — Marks: {{ s.marks | number:'1.1-1' }}
            | Fee: {{ s.fee | currency:'INR' }} | Joined: {{ s.joined | date:'mediumDate' }}
            @switch (s.dept) {
              @case ('CSE') { <span>[Computing]</span> }
              @default { <span>[Engineering]</span> }
            }
          </li>
        }
      </ul>
    }
  `
})
export class DirectivesPipesComponent {
  selectedDept = '';
  students = [
    { id: 1, name: 'Aarav Reddy', dept: 'CSE', marks: 91.5, fee: 85000, joined: new Date(2025, 7, 1) },
    { id: 2, name: 'Divya Sharma', dept: 'ECE', marks: 88.0, fee: 82000, joined: new Date(2025, 7, 1) },
  ];

  get filteredStudents() {
    return this.selectedDept ? this.students.filter(s => s.dept === this.selectedDept) : this.students;
  }
}
