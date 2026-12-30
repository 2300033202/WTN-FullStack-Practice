import { Routes } from '@angular/router';
import { Component, Injectable, inject, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class StudentApiService {
  private http = inject(HttpClient);
  getAll() { return this.http.get<any[]>('http://localhost:8091/students'); }
}

@Component({
  selector: 'app-students-http',
  standalone: true,
  template: `
    <h2>Students from Spring Boot MySQL API</h2>
    @if (loading) { <p>Loading...</p> }
    @if (error) { <p style="color:crimson">{{ error }}</p> }
    <ul>@for (s of list; track s.studentId) { <li>{{ s.studentName }} ({{ s.department }})</li> }</ul>
  `
})
export class StudentsHttpComponent implements OnInit {
  private api = inject(StudentApiService);
  list: any[] = [];
  loading = true;
  error = '';

  ngOnInit() {
    this.api.getAll().subscribe({
      next: (data) => { this.list = data; this.loading = false; },
      error: () => { this.error = 'Backend unavailable on port 8091.'; this.loading = false; }
    });
  }
}

export const routes: Routes = [
  { path: 'home', component: StudentsHttpComponent },
  { path: 'students', component: StudentsHttpComponent },
  { path: 'students/:id', component: StudentsHttpComponent },
  { path: 'add-student', component: StudentsHttpComponent },
  { path: '', redirectTo: 'home', pathMatch: 'full' }
];
