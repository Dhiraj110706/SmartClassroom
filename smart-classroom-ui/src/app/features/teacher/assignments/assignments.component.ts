import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { NavbarComponent } from '../../../shared/layout/navbar/navbar.component';

@Component({
  selector: 'app-assignments',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center mb-6 px-4 sm:px-0">
        <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Manage Assignments</h1>
        <button (click)="showCreateModal = true" class="bg-indigo-600 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all font-bold flex items-center">
          <i class="fas fa-plus mr-2"></i> New Assignment
        </button>
      </div>

      <!-- Class Filter -->
      <div class="mb-6 mx-4 sm:mx-0 bg-white p-5 shadow-sm rounded-2xl border border-gray-100 flex flex-col md:flex-row md:items-center gap-4">
         <div class="flex items-center text-indigo-600">
           <i class="fas fa-filter mr-2"></i>
           <span class="text-sm font-black uppercase tracking-wider">Filter Class</span>
         </div>
         <select [(ngModel)]="selectedClassId" (change)="loadAssignments()" class="flex-grow md:max-w-xs border-gray-200 rounded-xl shadow-sm py-2.5 px-4 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all">
            <option [value]="0">-- All Classes --</option>
            <option *ngFor="let cls of classes" [value]="cls.id">{{ cls.className }}</option>
         </select>
      </div>

      <!-- Assignments List -->
      <div class="space-y-4 px-4 sm:px-0">
        <div *ngIf="Number(selectedClassId) === 0" class="text-center py-20 text-gray-400 bg-white rounded-3xl shadow-sm border-2 border-dashed border-gray-100">
           <div class="mb-4 text-indigo-100">
             <i class="fas fa-book-open text-6xl"></i>
           </div>
           <p class="text-lg font-medium text-gray-500">Select a class to manage its assignments</p>
        </div>
        
        <div *ngIf="Number(selectedClassId) !== 0 && assignments.length === 0" class="text-center py-20 text-gray-400 bg-white rounded-3xl shadow-sm border-2 border-dashed border-gray-100">
           <p class="text-lg font-medium text-gray-500">No assignments created yet for this class.</p>
        </div>

        <div *ngFor="let ass of assignments" class="bg-white p-6 shadow-sm rounded-3xl border border-gray-50 relative hover:shadow-xl hover:border-indigo-100 transition-all duration-300 group">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
             <div class="flex-grow">
                <div class="flex items-center gap-2 mb-1">
                  <h2 class="text-xl font-black text-gray-900">{{ ass.title }}</h2>
                  <span class="bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded-md font-bold">#{{ass.id}}</span>
                </div>
                <p class="text-gray-500 text-sm line-clamp-2">{{ ass.description }}</p>
             </div>
             <div class="flex flex-col items-end shrink-0">
                <span class="text-xs font-black text-red-500 bg-red-50 px-3 py-1 rounded-full mb-3 flex items-center">
                  <i class="far fa-calendar-alt mr-2"></i> DUE: {{ ass.dueDate | date:'mediumDate' }}
                </span>
                <button (click)="viewSubmissions(ass)" class="w-full md:w-auto inline-flex justify-center items-center px-5 py-2.5 bg-indigo-50 text-sm font-bold rounded-xl text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all group-hover:scale-105">
                  <i class="fas fa-eye mr-2"></i> View Submissions
                </button>
             </div>
          </div>
        </div>
      </div>

      <!-- View Submissions Modal -->
      <div *ngIf="showSubmissionsModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" (click)="showSubmissionsModal = false"></div>
        
        <!-- Modal Content -->
        <div class="relative bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden transform transition-all animate-in zoom-in duration-200">
          <!-- Header -->
          <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
            <div>
              <h3 class="text-2xl font-black text-gray-900 tracking-tight">
                Submissions
              </h3>
              <p class="text-indigo-500 text-sm font-bold">{{selectedAssignment?.title}}</p>
            </div>
            <button (click)="showSubmissionsModal = false" class="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
          
          <!-- Body -->
          <div class="flex-grow overflow-y-auto p-6 bg-gray-50/30">
            <div *ngIf="loadingSubmissions" class="py-20 text-center">
                <i class="fas fa-circle-notch fa-spin text-4xl text-indigo-500 mb-4"></i>
                <p class="text-gray-500 font-bold">Fetching submissions...</p>
            </div>

            <div *ngIf="!loadingSubmissions && assignmentSubmissions.length === 0" class="py-20 text-center bg-white rounded-2xl border-2 border-dashed border-gray-200">
              <i class="fas fa-history text-5xl text-gray-200 mb-4"></i>
              <p class="text-gray-400 font-medium text-lg">No submissions recorded for this assignment yet.</p>
            </div>
            
            <div *ngIf="!loadingSubmissions && assignmentSubmissions.length > 0" class="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
              <table class="min-w-full divide-y divide-gray-100">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Student</th>
                    <th class="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                    <th class="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Work Content</th>
                    <th class="px-6 py-4 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Grading</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                  <tr *ngFor="let s of assignmentSubmissions" class="hover:bg-indigo-50/30 transition-colors">
                    <td class="px-6 py-5">
                      <div class="font-bold text-gray-900">{{s.studentName}}</div>
                      <div class="text-[10px] text-gray-400">ID: {{s.studentId}}</div>
                    </td>
                    <td class="px-6 py-5 text-sm text-gray-500">
                      {{s.submittedAt | date:'short'}}
                    </td>
                    <td class="px-6 py-5">
                      <div *ngIf="s.textContent" class="text-sm text-gray-600 max-w-xs truncate mb-2" [title]="s.textContent">{{s.textContent}}</div>
                      <a *ngIf="s.fileUrl" [href]="s.fileUrl" target="_blank" class="inline-flex items-center text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                        <i class="fas fa-paperclip mr-2"></i> Attachment
                      </a>
                    </td>
                    <td class="px-6 py-5 text-right">
                      <div class="inline-flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
                         <input type="text" [(ngModel)]="s.grade" placeholder="Score" class="w-20 border-none bg-transparent rounded-lg px-3 py-1.5 text-sm font-bold text-indigo-600 focus:ring-0">
                         <button (click)="gradeSubmission(s)" class="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-xs font-black hover:bg-indigo-700 transition-colors ml-1 shadow-sm">SAVE</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Footer -->
          <div class="p-6 border-t border-gray-100 bg-white flex justify-end shrink-0">
            <button (click)="showSubmissionsModal = false" class="px-8 py-3 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-colors">
              Close Viewer
            </button>
          </div>
        </div>
      </div>

      <!-- Create Modal -->
      <div *ngIf="showCreateModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" (click)="showCreateModal = false"></div>
        <div class="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl transform transition-all animate-in zoom-in duration-300 overflow-hidden">
          <div class="p-8 border-b border-gray-50 flex justify-between items-center">
            <h2 class="text-2xl font-black text-gray-900 tracking-tight">Create Assignment</h2>
            <button (click)="showCreateModal = false" class="text-gray-400 hover:text-gray-600">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
          
          <div class="p-8 space-y-5">
            <div>
              <label class="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Target Class</label>
              <select [(ngModel)]="newAssignment.classId" class="w-full px-4 py-3 border border-gray-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium">
                 <option [value]="0">-- Select Class --</option>
                 <option *ngFor="let cls of classes" [value]="cls.id">{{ cls.className }}</option>
              </select>
            </div>
            
            <div>
              <label class="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Assignment Title</label>
              <input [(ngModel)]="newAssignment.title" type="text" class="w-full px-4 py-3 border border-gray-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium" placeholder="e.g. History Project Phase 1">
            </div>
            
            <div>
              <label class="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Instructions</label>
              <textarea [(ngModel)]="newAssignment.description" rows="5" class="w-full px-4 py-3 border border-gray-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium" placeholder="Describe the task and requirements..."></textarea>
            </div>
            
            <div>
              <label class="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Submission Deadline</label>
              <input [(ngModel)]="newAssignment.dueDate" type="datetime-local" class="w-full px-4 py-3 border border-gray-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium">
            </div>

            <div class="flex justify-end gap-3 pt-6 border-t border-gray-100 mt-4">
              <button (click)="showCreateModal = false" class="px-6 py-3 font-bold text-gray-500 hover:text-gray-700 transition-colors">Discard</button>
              <button (click)="createAssignment()" [disabled]="!isFormValid()" class="px-10 py-3 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-indigo-100">
                Publish Work
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AssignmentsComponent implements OnInit {
  classes: any[] = [];
  assignments: any[] = [];
  teacherId: number = 0;
  
  selectedClassId: any = 0;
  showCreateModal = false;
  
  // Submission management
  showSubmissionsModal = false;
  loadingSubmissions = false;
  selectedAssignment: any = null;
  assignmentSubmissions: any[] = [];

  newAssignment = {
    classId: 0,
    title: '',
    description: '',
    dueDate: new Date().toISOString().slice(0, 16)
  };

  Number = Number; // Helper for template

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

  loadAssignments() {
    if(!this.selectedClassId || Number(this.selectedClassId) === 0) {
       this.assignments = [];
       return;
    }
    this.apiService.get<any[]>(`Assignments/class/${this.selectedClassId}`).subscribe({
      next: (data) => {
         this.assignments = data.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      },
      error: (err) => console.error(err)
    });
  }

  viewSubmissions(assignment: any) {
    const aid = assignment.id || assignment.Id;
    if (!aid) {
      alert('Error: Assignment ID not found.');
      return;
    }

    this.selectedAssignment = assignment;
    this.loadingSubmissions = true;
    this.assignmentSubmissions = [];
    this.showSubmissionsModal = true;

    this.apiService.get<any[]>(`Submissions/assignment/${aid}`).subscribe({
      next: (data) => {
        this.assignmentSubmissions = data;
        this.loadingSubmissions = false;
      },
      error: (err) => {
        console.error('API Error:', err);
        this.loadingSubmissions = false;
        alert('Could not load submissions. Please check permissions.');
      }
    });
  }

  gradeSubmission(submission: any) {
    const body = { grade: submission.grade };
    this.apiService.put(`Submissions/${submission.id}/grade`, body).subscribe({
      next: () => {
        alert('Grade saved successfully!');
      },
      error: (err) => {
        console.error(err);
        alert('Could not save grade.');
      }
    });
  }

  isFormValid() {
    return this.newAssignment.classId > 0 && 
           this.newAssignment.title.trim().length > 0 && 
           this.newAssignment.description.trim().length > 0 &&
           this.newAssignment.dueDate;
  }

  createAssignment() {
    if (!this.isFormValid()) return;
    
    const isoDate = new Date(this.newAssignment.dueDate).toISOString();

    const body = {
       title: this.newAssignment.title,
       description: this.newAssignment.description,
       dueDate: isoDate,
       classId: Number(this.newAssignment.classId),
       createdByTeacherId: this.teacherId
    };
    
    this.apiService.post('Assignments', body).subscribe({
      next: () => {
        this.showCreateModal = false;
        if(Number(this.newAssignment.classId) === Number(this.selectedClassId)) {
           this.loadAssignments();
        }
        
        this.newAssignment = { 
           classId: 0, 
           title: '', 
           description: '', 
           dueDate: new Date().toISOString().slice(0, 16) 
        };
        alert('Assignment created successfully!');
      },
      error: (err) => {
        console.error(err);
        alert('Could not create assignment.');
      }
    });
  }
}
