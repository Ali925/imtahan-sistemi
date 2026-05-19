import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'lesson', pathMatch: 'full' },
  {
    path: 'lesson',
    loadComponent: () =>
      import('./pages/lesson/lesson.component').then(m => m.LessonComponent),
  },
  {
    path: 'student',
    loadComponent: () =>
      import('./pages/student/student.component').then(m => m.StudentComponent),
  },
  {
    path: 'quiz',
    loadComponent: () =>
      import('./pages/quiz/quiz.component').then(m => m.QuizComponent),
  },
];