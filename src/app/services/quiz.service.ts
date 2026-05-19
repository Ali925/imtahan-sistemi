import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Quiz } from '../models/quiz.model';
import { quizzesData } from '../data/quizzes';

@Injectable({
  providedIn: 'root'
})
export class QuizService {
  private quizsSubject = new BehaviorSubject<Quiz[]>(quizzesData);

  quizs$: Observable<Quiz[]> = this.quizsSubject.asObservable();

  private nextId = 11;

  addQuiz(quiz: Omit<Quiz, 'id'>): void {
    const current = this.quizsSubject.getValue();
    this.quizsSubject.next([
      ...current,
      { ...quiz, id: this.nextId++ }
    ]);
  }

  deleteQuiz(id: number): void {
    const current = this.quizsSubject.getValue();
    this.quizsSubject.next(current.filter(q => q.id !== id)); 
  }
}