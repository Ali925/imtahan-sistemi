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

import { StudentService } from '../../services/student.service';
import { Student } from '../../models/student.model';
import { AddStudentDialogComponent } from '../../components/add-student-dialog/add-student-dialog.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../components/confirm-dialog/confirm-dialog.component';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-student',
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
  templateUrl: './student.component.html',
  styleUrl: './student.component.scss'
})
export class StudentComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['number', 'name', 'surname', 'class', 'actions'];
  dataSource = new MatTableDataSource<Student>([]);

  searchControl = new FormControl('');
  pageSizeControl = new FormControl(5);
  pageSizeOptions = [5, 10, 25];

  totalCount = 0;

  private destroy$ = new Subject<void>();

  constructor(
    private studentService: StudentService,
    private dialog: MatDialog,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    combineLatest([
      this.studentService.students$,
      this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged()
      )
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([students, searchTerm]) => {
        this.totalCount = students.length;
        this.dataSource.data = students;
        this.dataSource.filter = (searchTerm ?? '').trim().toLowerCase();

        if (this.paginator) {
          this.paginator.firstPage();
        }
      });

    this.dataSource.filterPredicate = (data: Student, filter: string) => {
      const search = filter.toLowerCase();
      return (
        data.number.toString().includes(search) ||
        data.name.toLowerCase().includes(search) ||
        data.surname.toLowerCase().includes(search) ||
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
    const dialogRef = this.dialog.open(AddStudentDialogComponent, {
      width: '540px',
      disableClose: true,
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        if (result) {
          this.studentService.addStudent(result);
          this.toastService.showToast('Şagird uğurla əlavə edildi!', 'success');
        }
      });
  }

  deleteStudent(id: number): void {
    const dialogRef = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '400px',
        data: {
          title: 'Şagirdi sil',
          message: 'Bu şagirdi silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz.',
          confirmText: 'Sil',
          cancelText: 'Ləğv et',
        }
      }
    );

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(confirmed => {
        if (confirmed) {
          this.studentService.deleteStudent(id);
          this.toastService.showToast('Şagird uğurla silindi!', 'success');
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}