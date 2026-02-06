import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { ExamService } from '../../../core/services/exam.service';

@Component({
  selector: 'app-exam-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatTableModule, MatIconModule],
  template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">Exams</h1>
        <a routerLink="/teacher/exams/create" mat-raised-button color="primary">
          <mat-icon>add</mat-icon> Create Exam
        </a>
      </div>

      <table mat-table [dataSource]="(exams$ | async) || []" class="w-full bg-white shadow rounded">
        <!-- Title Column -->
        <ng-container matColumnDef="title">
          <th mat-header-cell *matHeaderCellDef> Title </th>
          <td mat-cell *matCellDef="let exam"> {{exam.title}} </td>
        </ng-container>

        <!-- Status Column -->
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef> Status </th>
          <td mat-cell *matCellDef="let exam"> 
            <span class="px-2 py-1 rounded text-xs" 
                  [ngClass]="{'bg-green-100 text-green-800': exam.status === 'PUBLISHED', 'bg-gray-100': exam.status === 'DRAFT'}">
              {{exam.status}}
            </span>
          </td>
        </ng-container>

        <!-- Actions Column -->
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef> Actions </th>
          <td mat-cell *matCellDef="let exam">
            <a [routerLink]="['/teacher/exams/edit', exam.id]" mat-button color="primary">
              <mat-icon>edit</mat-icon> Edit
            </a>
            <a [routerLink]="['/exam/take', exam.id]" mat-button color="accent">Preview</a>
            <button mat-icon-button color="warn" (click)="deleteExam(exam.id)" title="Delete">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </div>
  `
})
export class ExamListComponent {
  private examService = inject(ExamService);
  exams$ = this.examService.getExams();
  displayedColumns = ['title', 'status', 'actions'];

  deleteExam(examId: string) {
    if (confirm('Are you sure you want to delete this exam?')) {
      this.examService.deleteExam(examId).subscribe({
        next: () => {
          // Refresh the exam list
          this.exams$ = this.examService.getExams();
          alert('Exam deleted successfully!');
        },
        error: (err: any) => {
          console.error('Error deleting exam:', err);
          alert('Failed to delete exam.');
        }
      });
    }
  }
}
