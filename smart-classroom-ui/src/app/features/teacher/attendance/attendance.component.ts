import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { NavbarComponent } from '../../../shared/layout/navbar/navbar.component';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-6">Mark Attendance</h1>

      <!-- Class & Date Selection -->
      <div class="bg-white p-6 shadow rounded-lg mb-6 flex space-x-4 items-end">
        <div class="flex-grow">
          <label class="block text-sm font-medium text-gray-700 mb-1">Select Class</label>
          <select [(ngModel)]="selectedClassId" (change)="onClassChange()" class="w-full border-gray-300 rounded shadow-sm py-2 px-3">
            <option [value]="0">-- Select a Class --</option>
            <option *ngFor="let cls of classes" [value]="cls.id">{{ cls.className }}</option>
          </select>
        </div>
        <div class="flex-grow">
           <label class="block text-sm font-medium text-gray-700 mb-1">Date</label>
           <input [(ngModel)]="selectedDate" type="date" (change)="loadExpectedAttendance()" class="w-full border-gray-300 rounded shadow-sm py-2 px-3">
        </div>
        <div>
           <button (click)="loadStudentsAndAttendance()" [disabled]="!selectedClassId || selectedClassId === 0 || !selectedDate" class="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 disabled:opacity-50">Load Students</button>
        </div>
      </div>

      <!-- Students List -->
      <div *ngIf="studentsLoaded && activeClass" class="bg-white shadow rounded-lg overflow-hidden">
        <div class="px-4 py-5 sm:px-6 border-b flex justify-between items-center">
            <h3 class="text-lg leading-6 font-medium text-gray-900">
              Students in {{ activeClass.className }}
            </h3>
            <div class="text-sm text-gray-500">
               Date: {{ selectedDate }}
            </div>
        </div>
        
        <div class="p-4" *ngIf="students.length === 0">
           <p class="text-gray-500 italic text-center py-4">No students are currently enrolled in this class.</p>
        </div>

        <ul class="divide-y divide-gray-200" *ngIf="students.length > 0">
           <li *ngFor="let student of students" class="px-4 py-4 flex items-center justify-between">
             <div>
                <p class="text-sm font-medium text-gray-900">{{ student.name }}</p>
                <p class="text-xs text-gray-500">{{ student.email }}</p>
             </div>
             
             <!-- Status Radio Buttons -->
             <div class="flex space-x-4">
                <label class="inline-flex items-center">
                  <input type="radio" [name]="'status_' + student.id" value="Present" [checked]="getStudentStatus(student.id) === 'Present'" (change)="markStatus(student.id, 'Present')" class="form-radio text-green-600 w-4 h-4">
                  <span class="ml-2 text-sm text-gray-700">Present</span>
                </label>
                <label class="inline-flex items-center">
                  <input type="radio" [name]="'status_' + student.id" value="Absent" [checked]="getStudentStatus(student.id) === 'Absent'" (change)="markStatus(student.id, 'Absent')" class="form-radio text-red-600 w-4 h-4">
                  <span class="ml-2 text-sm text-gray-700">Absent</span>
                </label>
                <label class="inline-flex items-center">
                  <input type="radio" [name]="'status_' + student.id" value="Late" [checked]="getStudentStatus(student.id) === 'Late'" (change)="markStatus(student.id, 'Late')" class="form-radio text-yellow-500 w-4 h-4">
                  <span class="ml-2 text-sm text-gray-700">Late</span>
                </label>
             </div>
           </li>
        </ul>
        
        <div class="px-4 py-3 bg-gray-50 text-right sm:px-6 border-t" *ngIf="students.length > 0">
           <p class="text-xs text-gray-500 mr-4 inline-block">* Attendance auto-saves on selection</p>
        </div>
      </div>
    </div>
  `
})
export class AttendanceComponent implements OnInit {
  classes: any[] = [];
  teacherId: number = 0;
  
  selectedClassId: number = 0;
  selectedDate: string = new Date().toISOString().split('T')[0];
  
  activeClass: any = null;
  students: any[] = [];
  studentsLoaded = false;
  
  // Mapping of studentId -> attendance status ('Present', 'Absent', 'Late')
  attendanceRecords: { [key: number]: string } = {};

  constructor(
    private apiService: ApiService,
    private tokenService: TokenService
  ) {
    const user = this.tokenService.getUser();
    if(user) {
      this.teacherId = user.id;
    }
  }

  ngOnInit(): void {
    this.loadClasses();
  }

  loadClasses() {
    this.apiService.get<any[]>('Classes').subscribe({
      next: (data) => {
        this.classes = data.filter(c => Number(c.teacherId) === Number(this.teacherId));
      },
      error: (err) => console.error(err)
    });
  }

  onClassChange() {
    this.studentsLoaded = false;
  }

  loadExpectedAttendance() {
     if(this.studentsLoaded) {
       this.loadStudentsAndAttendance();
     }
  }

  loadStudentsAndAttendance() {
    if (!this.selectedClassId || !this.selectedDate) return;

    this.apiService.get<any>(`Classes/${this.selectedClassId}`).subscribe({
      next: (classData) => {
        this.activeClass = classData;
        this.students = classData.students || [];
        this.studentsLoaded = true;
        this.attendanceRecords = {};
        
        this.apiService.get<any[]>(`Attendance/class/${this.selectedClassId}?date=${this.selectedDate}`).subscribe({
           next: (attendanceData) => {
              attendanceData.forEach(record => {
                 this.attendanceRecords[record.studentId] = record.status;
              });
           },
           error: (err) => console.error('Could not load attendance records', err)
        });
      },
      error: (err) => {
         console.error(err);
         alert("Could not load class details");
      }
    });
  }

  getStudentStatus(studentId: number): string {
     return this.attendanceRecords[studentId] || '';
  }

  markStatus(studentId: number, status: string) {
    this.attendanceRecords[studentId] = status;
    
    const body = {
      classId: Number(this.activeClass.id),
      studentId: Number(studentId),
      date: new Date(this.selectedDate).toISOString(),
      status: status
    };
    
    this.apiService.post('Attendance/mark', body).subscribe({
       next: () => {
         // Success
       },
       error: (err) => {
         console.error('Failed to mark', err);
         alert('Failed to save attendance for student');
       }
    });
  }
}
