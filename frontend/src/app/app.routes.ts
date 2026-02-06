import { Routes } from '@angular/router';
import { TeacherLayoutComponent } from './core/layouts/teacher-layout/teacher-layout.component';
import { StudentLayoutComponent } from './core/layouts/student-layout/student-layout.component';
import { DashboardComponent } from './features/teacher/dashboard/dashboard.component';
import { ExamRunnerComponent } from './features/student/exam-runner/exam-runner.component';

export const routes: Routes = [
    {
        path: 'teacher',
        component: TeacherLayoutComponent,
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', component: DashboardComponent },
            {
                path: 'exams',
                loadComponent: () => import('./features/teacher/exam-list/exam-list.component').then(m => m.ExamListComponent)
            },
            {
                path: 'exams/create',
                loadComponent: () => import('./features/teacher/exam-builder/exam-builder.component').then(m => m.ExamBuilderComponent)
            },
            {
                path: 'exams/edit/:id',
                loadComponent: () => import('./features/teacher/exam-builder/exam-builder.component').then(m => m.ExamBuilderComponent)
            }
        ]
    },
    {
        path: 'exam',
        component: StudentLayoutComponent,
        children: [
            { path: 'take/:id', component: ExamRunnerComponent }
        ]
    },
    { path: '', redirectTo: 'teacher', pathMatch: 'full' }, // Default for now
];
