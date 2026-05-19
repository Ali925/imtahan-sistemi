import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';

import { maxDateValidator } from '../../validators/date.validator';
import { LessonService } from '../../services/lesson.service';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-add-quiz-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule
  ],
  templateUrl: './add-quiz-dialog.component.html',
  styleUrl: './add-quiz-dialog.component.scss'
})
export class AddQuizDialogComponent {
  quizForm: FormGroup;
  today: Date = new Date();
  lessonCodes: string[];
  studentNumbers: number[];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AddQuizDialogComponent>,
    private lessonService: LessonService,
    private studentService: StudentService
  ) {
    this.quizForm = this.fb.group({
      lessonCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(3)]],
      studentNumber: [null, [Validators.required, Validators.minLength(1), Validators.maxLength(5)]],
      date: ['', [Validators.required, maxDateValidator(this.today)]],
      result: [null, [Validators.required, Validators.min(0), Validators.max(5)]],
    });
    this.lessonCodes = this.lessonService.lessonCodes;
    this.studentNumbers = this.studentService.studentNumbers;
  }

  onSubmit(): void {
    if (this.quizForm.valid) {
      this.dialogRef.close(this.quizForm.value);
    }
  }
}