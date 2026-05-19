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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged, startWith } from 'rxjs/operators';

import { LessonService } from '../../services/lesson.service';
import { Lesson } from '../../models/lesson.model';
import { AddLessonDialogComponent } from '../../components/add-lesson-dialog/add-lesson-dialog.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../components/confirm-dialog/confirm-dialog.component';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-lesson',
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
    MatTooltipModule,
    MatSnackBarModule
  ],
  templateUrl: './lesson.component.html',
  styleUrl: './lesson.component.scss'
})
export class LessonComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['code', 'name', 'class', 'teacher', 'actions'];
  dataSource = new MatTableDataSource<Lesson>([]);

  searchControl = new FormControl('');
  pageSizeControl = new FormControl(5);
  pageSizeOptions = [5, 10, 25];

  totalCount = 0;

  private destroy$ = new Subject<void>();

  constructor(
    private lessonService: LessonService,
    private dialog: MatDialog,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    combineLatest([
      this.lessonService.lessons$,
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

    this.dataSource.filterPredicate = (data: Lesson, filter: string) => {
      const search = filter.toLowerCase();
      return (
        data.code.toLowerCase().includes(search) ||
        data.name.toLowerCase().includes(search) ||
        data.teacherName.toLowerCase().includes(search) ||
        data.teacherSurname.toLowerCase().includes(search) ||
        data.class.toString().includes(search)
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
    const dialogRef = this.dialog.open(AddLessonDialogComponent, {
      width: '540px',
      disableClose: true,
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        if (result) {
          this.lessonService.addLesson(result);
          this.toastService.showToast('Dərs uğurla əlavə edildi!', 'success');
        }
      });
  }

  deleteLesson(id: number): void {
    const dialogRef = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '400px',
        data: {
          title: 'Dərsi sil',
          message: 'Bu dərsi silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz.',
          confirmText: 'Sil',
          cancelText: 'Ləğv et',
        }
      }
    );

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(confirmed => {
        if (confirmed) {
          this.lessonService.deleteLesson(id);
          this.toastService.showToast('Dərs uğurla silindi!', 'success');
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}