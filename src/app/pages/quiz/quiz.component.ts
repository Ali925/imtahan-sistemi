import { Component, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged, startWith } from 'rxjs/operators';

import { QuizService } from '../../services/quiz.service';
import { Quiz } from '../../models/quiz.model';
import { AddQuizDialogComponent } from '../../components/add-quiz-dialog/add-quiz-dialog.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../components/confirm-dialog/confirm-dialog.component';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule,
    MatDialogModule,
  ],
  templateUrl: './quiz.component.html',
  styleUrl: './quiz.component.scss'
})
export class QuizComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['lessonCode', 'studentNumber', 'date', 'result', 'actions'];
  dataSource = new MatTableDataSource<Quiz>([]);

  searchControl = new FormControl('');
  pageSizeControl = new FormControl(5);
  pageSizeOptions = [5, 10, 25];

  totalCount = 0;

  private destroy$ = new Subject<void>();

  constructor(
    private quizService: QuizService,
    private dialog: MatDialog,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    combineLatest([
      this.quizService.quizs$,
      this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged()
      )
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([dersler, searchTerm]) => {
        this.totalCount = dersler.length;
        this.dataSource.data = dersler;
        this.dataSource.filter = (searchTerm ?? '').trim().toLowerCase();

        if (this.paginator) {
          this.paginator.firstPage();
        }
      });

    this.dataSource.filterPredicate = (data: Quiz, filter: string) => {
      const search = filter.toLowerCase();
      return (
        data.lessonCode.toLowerCase().includes(search) ||
        data.studentNumber.toString().includes(search)
      );
    };

    this.pageSizeControl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(size => {
        if (this.paginator && size) {
          this.paginator.pageSize = size;
          this.paginator.firstPage();
        }
      });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(AddQuizDialogComponent, {
      width: '540px',
      disableClose: true,
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        if (result) {
          this.quizService.addQuiz(result);
          this.toastService.showToast('İmtahan uğurla əlavə edildi!', 'success');
        }
      });
  }

  deleteQuiz(id: number): void {
    const dialogRef = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '400px',
        data: {
          title: 'İmtahanı sil',
          message: 'Bu imtahanı silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz.',
          confirmText: 'Sil',
          cancelText: 'Ləğv et',
        }
      }
    );

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(confirmed => {
        if (confirmed) {
          this.quizService.deleteQuiz(id);
          this.toastService.showToast('İmtahan uğurla silindi!', 'success');
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}