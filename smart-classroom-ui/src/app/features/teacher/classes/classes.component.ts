import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { NavbarComponent } from '../../../shared/layout/navbar/navbar.component';

@Component({
  selector: 'app-classes',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-bold text-gray-900">My Classes</h1>
        <button (click)="showCreateModal = true" class="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">Create Class</button>
      </div>

      <!-- Classes Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div *ngFor="let cls of classes" class="bg-white p-6 shadow rounded-lg border-t-4 border-indigo-500">
          <h2 class="text-xl font-bold text-gray-800">{{ cls.className }}</h2>
          <div class="mt-4 flex space-x-2">
             <button (click)="viewClassDetails(cls.id)" class="bg-indigo-100 text-indigo-700 px-3 py-1 rounded text-sm hover:bg-indigo-200">Manage Students</button>
          </div>
        </div>
        <div *ngIf="classes.length === 0" class="col-span-3 text-center py-10 text-gray-500 bg-white rounded shadow">
          You haven't created any classes yet.
        </div>
      </div>

      <!-- Create Class Modal -->
      <div *ngIf="showCreateModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center">
        <div class="bg-white p-6 rounded-lg shadow-xl w-96 max-w-full">
          <h2 class="text-xl font-bold mb-4">Create New Class</h2>
          <div class="mb-4">
            <label class="block text-gray-700 text-sm font-bold mb-2">Class Name</label>
            <input [(ngModel)]="newClassName" type="text" class="w-full px-3 py-2 border rounded shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="e.g. Mathematics 101">
          </div>
          <div class="flex justify-end space-x-2">
            <button (click)="showCreateModal = false" class="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400">Cancel</button>
            <button (click)="createClass()" [disabled]="!newClassName" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">Create</button>
          </div>
        </div>
      </div>

      <!-- Manage Class Modal -->
      <div *ngIf="selectedClass" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center">
        <div class="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold text-gray-800">{{ selectedClass.className }} - Students</h2>
            <button (click)="selectedClass = null" class="text-gray-500 hover:text-gray-700">
              <span class="text-2xl">&times;</span>
            </button>
          </div>

          <!-- Add Student Form -->
          <div class="mb-6 p-4 bg-gray-50 rounded border flex space-x-2">
             <div class="flex-grow">
               <label class="block text-sm font-medium text-gray-700 mb-1">Add Student (Select)</label>
               <select [(ngModel)]="studentToAddId" class="w-full border-gray-300 rounded shadow-sm py-2 px-3">
                 <option [value]="0">-- Select a Student --</option>
                 <option *ngFor="let s of allStudents" [value]="s.id">{{ s.name }} ({{ s.email }})</option>
               </select>
             </div>
             <div class="flex items-end">
               <button (click)="addStudent()" [disabled]="!studentToAddId || studentToAddId === 0" class="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 disabled:opacity-50">Add</button>
             </div>
          </div>

          <!-- Enrolled Students List -->
          <div>
            <h3 class="font-bold text-gray-700 mb-2 border-b pb-2">Enrolled Students ({{selectedClass.students?.length || 0}})</h3>
            <ul class="divide-y divide-gray-200 h-64 overflow-y-auto">
               <li *ngFor="let s of selectedClass.students" class="py-3 flex justify-between">
                 <div>
                    <p class="text-sm font-medium text-gray-900">{{ s.name }}</p>
                    <p class="text-sm text-gray-500">{{ s.email }}</p>
                 </div>
               </li>
               <li *ngIf="!selectedClass.students || selectedClass.students.length === 0" class="py-4 text-center text-gray-500">
                 No students enrolled.
               </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClassesComponent implements OnInit {
  classes: any[] = [];
  allStudents: any[] = [];
  
  showCreateModal = false;
  newClassName = '';
  
  selectedClass: any = null;
  studentToAddId: number = 0;
  
  teacherId: number = 0;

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
    this.loadAllStudents();
  }

  loadClasses() {
    this.apiService.get<any[]>('Classes').subscribe({
      next: (data) => {
        // filter classes taught by this teacher
        this.classes = data.filter(c => c.teacherId === this.teacherId);
      },
      error: (err) => console.error(err)
    });
  }

  loadAllStudents() {
    // API endpoint doesn't exist to get ONLY students unless we hit Users?role=Student
    // Let's use it!
    this.apiService.get<any[]>('Users?role=Student').subscribe({
      next: (data) => this.allStudents = data,
      error: (err) => console.error(err)
    });
  }

  createClass() {
    if (!this.newClassName) return;
    const body = {
      className: this.newClassName,
      teacherId: this.teacherId
    };
    
    this.apiService.post('Classes', body).subscribe({
      next: () => {
        this.showCreateModal = false;
        this.newClassName = '';
        this.loadClasses();
      },
      error: (err) => {
        console.error(err);
        alert('Could not create class.');
      }
    });
  }

  viewClassDetails(id: number) {
    this.apiService.get<any>(`Classes/${id}`).subscribe({
      next: (data) => {
        this.selectedClass = data;
        this.studentToAddId = 0;
      },
      error: (err) => console.error(err)
    });
  }

  addStudent() {
    if (!this.studentToAddId || !this.selectedClass) return;
    
    const body = { studentId: Number(this.studentToAddId) };
    
    this.apiService.post(`Classes/${this.selectedClass.id}/students`, body).subscribe({
      next: () => {
        alert('Student added successfully!');
        this.viewClassDetails(this.selectedClass.id); // reload modal content
      },
      error: (err) => {
        console.error(err);
        alert(err.error || 'Failed to add student. They may already be in the class.');
      }
    });
  }
}
