import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Lesson } from '../models/lesson.model';
import { lessonsData } from '../data/lessons';

@Injectable({
  providedIn: 'root'
})
export class LessonService {
  private lessonsSubject = new BehaviorSubject<Lesson[]>(lessonsData);

  lessons$: Observable<Lesson[]> = this.lessonsSubject.asObservable();

  private nextId = 11;

  get lessonCodes(): string[] {
    const current = this.lessonsSubject.getValue();
    return current.map(l => l.code);
  }

  addLesson(lesson: Omit<Lesson, 'id'>): void {
    const current = this.lessonsSubject.getValue();
    this.lessonsSubject.next([
      ...current,
      { ...lesson, id: this.nextId++ }
    ]);
  }

  deleteLesson(id: number): void {
    const current = this.lessonsSubject.getValue();
    this.lessonsSubject.next(current.filter(l => l.id !== id)); 
  }
}