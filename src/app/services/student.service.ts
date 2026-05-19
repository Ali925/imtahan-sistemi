import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Student } from '../models/student.model';
import { studentsData } from '../data/students';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private studentsSubject = new BehaviorSubject<Student[]>(studentsData);

  students$: Observable<Student[]> = this.studentsSubject.asObservable();

  private nextId = 11;

  get studentNumbers(): number[] {
    const current = this.studentsSubject.getValue();
    return current.map(s => s.number);
  }

  addStudent(student: Omit<Student, 'id'>): void {
    const current = this.studentsSubject.getValue();
    this.studentsSubject.next([
      ...current,
      { ...student, id: this.nextId++ }
    ]);
  }

  deleteStudent(id: number): void {
    const current = this.studentsSubject.getValue();
    this.studentsSubject.next(current.filter(s => s.id !== id)); 
  } 
}