import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-material-dashboard',
  standalone: true,
  imports: [
    MatToolbarModule, MatSidenavModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatDialogModule
  ],
  template: `
    <mat-toolbar color="primary">Student Management — Angular Material</mat-toolbar>
    <mat-sidenav-container>
      <mat-sidenav mode="side" opened>Menu: Students | Courses</mat-sidenav>
      <mat-sidenav-content>
        <table mat-table [dataSource]="students" matSort>
          <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th><td mat-cell *matCellDef="let s">{{ s.name }}</td></ng-container>
          <ng-container matColumnDef="dept"><th mat-header-cell *matHeaderCellDef>Dept</th><td mat-cell *matCellDef="let s">{{ s.dept }}</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="['name', 'dept']"></tr>
          <tr mat-row *matRowDef="let row; columns: ['name', 'dept'];"></tr>
        </table>
        <mat-paginator [pageSizeOptions]="[5, 10]"></mat-paginator>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `
})
export class MaterialDashboardComponent {
  students = [
    { name: 'Aarav Reddy', dept: 'CSE' },
    { name: 'Divya Sharma', dept: 'ECE' },
  ];
}
