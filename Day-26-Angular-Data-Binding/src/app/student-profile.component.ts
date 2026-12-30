import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [FormsModule],
  template: `
    <h2>{{ title }}</h2>
    <img [src]="avatarUrl" alt="Student avatar" width="64" />
    <p>Student Name: <strong>{{ studentName }}</strong> | Dept: {{ department }}</p>
    <input [(ngModel)]="studentName" placeholder="Edit name (two-way binding)" />
    <button [disabled]="!studentName" (click)="saveProfile()">Save Profile</button>
    <p>{{ message }}</p>
  `
})
export class StudentProfileComponent {
  title = 'Day 26 — Student Profile & Data Binding';
  avatarUrl = 'https://placehold.co/64x64';
  studentName = 'Aarav Reddy';
  department = 'CSE';
  message = '';

  saveProfile() {
    this.message = `Saved profile for ${this.studentName}`;
  }
}
