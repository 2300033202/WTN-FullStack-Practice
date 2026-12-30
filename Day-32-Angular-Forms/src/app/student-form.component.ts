import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-student-reactive-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h2>Day 32 — Angular Reactive Student Form</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <input formControlName="studentName" placeholder="Student Name" />
      <input formControlName="email" placeholder="Email" />
      <input formControlName="rollNumber" placeholder="Roll e.g. 23CSE101" />
      <input type="number" formControlName="marks" placeholder="Marks (0-100)" />
      <button type="submit" [disabled]="form.invalid">Submit</button>
    </form>
  `
})
export class StudentReactiveFormComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);

  form = this.fb.group({
    studentName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    rollNumber: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9]{4,12}$/)]],
    marks: [80, [Validators.required, Validators.min(0), Validators.max(100)]]
  });

  submit() {
    if (this.form.valid) {
      this.http.post('http://localhost:8091/students', this.form.value).subscribe();
    }
  }
}
