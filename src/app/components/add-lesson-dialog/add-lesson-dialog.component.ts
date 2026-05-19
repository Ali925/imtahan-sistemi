import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-add-lesson-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './add-lesson-dialog.component.html',
  styleUrl: './add-lesson-dialog.component.scss'
})
export class AddLessonDialogComponent {
  lessonForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AddLessonDialogComponent>
  ) {
    this.lessonForm = this.fb.group({
      code:    ['', [Validators.required, Validators.minLength(3), Validators.maxLength(3)]],
      name:     ['', [Validators.required, Validators.maxLength(30)]],
      class:       [null, [Validators.required, Validators.min(1), Validators.max(11)]],
      teacherName:   ['', [Validators.required, Validators.maxLength(20)]],
      teacherSurname:['', [Validators.required, Validators.maxLength(20)]],
    });
  }

  onSubmit(): void {
    if (this.lessonForm.valid) {
      this.dialogRef.close({
        ...this.lessonForm.value,
        code: this.lessonForm.value.code.toUpperCase(),
      });
    }
  }
}