import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { NavbarComponent } from '../../../shared/layout/navbar/navbar.component';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [NavbarComponent, CommonModule, FormsModule],
  template: `
    <app-navbar></app-navbar>
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-6 font-primary">Student Dashboard</h1>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white overflow-hidden shadow-sm rounded-2xl border-l-4 border-indigo-500 p-6">
            <dt class="text-sm font-medium text-gray-500 uppercase tracking-wider">Upcoming Assignments</dt>
            <dd class="mt-2 text-4xl font-extrabold text-gray-900">{{stats?.upcomingAssignments || 0}}</dd>
        </div>
        <div class="bg-white overflow-hidden shadow-sm rounded-2xl border-l-4 border-green-500 p-6">
            <dt class="text-sm font-medium text-gray-500 uppercase tracking-wider">Attendance Rate</dt>
            <dd class="mt-2 text-4xl font-extrabold text-gray-900">{{stats?.attendancePercentage || 0}}%</dd>
        </div>
        <div class="bg-white overflow-hidden shadow-sm rounded-2xl border-l-4 border-yellow-500 p-6">
            <dt class="text-sm font-medium text-gray-500 uppercase tracking-wider">Recent Announcements</dt>
            <dd class="mt-2 text-4xl font-extrabold text-gray-900">{{stats?.recentAnnouncements || 0}}</dd>
        </div>
      </div>


      
      <div id="hub-content" class="bg-white shadow-xl rounded-3xl overflow-hidden border border-gray-100">
        <div class="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
           <div>
              <h3 class="text-2xl font-bold text-gray-900">Your Learning Hub</h3>
              <p class="text-gray-500 mt-1">Manage your classwork and track progress</p>
           </div>
           <div class="flex items-center space-x-3 bg-gray-50 p-2 rounded-xl border border-gray-100">
              <label class="text-sm font-semibold text-gray-600 ml-2">Class:</label>
              <select [(ngModel)]="selectedClassId" (change)="onClassSelected()" class="bg-transparent border-none focus:ring-0 text-sm font-bold text-indigo-600 pr-8">
                 <option [value]="0">-- Select Class --</option>
                 <option *ngFor="let cls of classes" [value]="cls.id">{{ cls.className }}</option>
              </select>
           </div>
        </div>

        <div class="p-8">
           <div *ngIf="Number(selectedClassId) === 0" class="text-center py-20">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full mb-4">
                <i class="fas fa-graduation-cap text-2xl"></i>
              </div>
              <p class="text-xl font-medium text-gray-900">Get started by selecting a class</p>
              <p class="text-gray-500 mt-2">View your assignments, announcements, and attendance for each course.</p>
           </div>
           
           <div *ngIf="Number(selectedClassId) !== 0">
               <!-- Tabs -->
               <div class="flex space-x-1 bg-gray-100 p-1 rounded-2xl mb-8 max-w-md">
                  <button *ngFor="let tab of ['assignments', 'announcements', 'attendance']"
                          (click)="activeTab = tab"
                          [class.bg-white]="activeTab === tab"
                          [class.shadow-sm]="activeTab === tab"
                          [class.text-indigo-600]="activeTab === tab"
                          class="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 capitalize text-gray-500 hover:text-gray-700">
                    {{tab}}
                  </button>
               </div>
               
               <!-- Assignments -->
               <div *ngIf="activeTab === 'assignments'" class="space-y-6">
                  <div *ngIf="assignments.length === 0" class="p-12 text-center text-gray-400 border-2 border-dashed rounded-3xl">
                    No assignments found for this class.
                  </div>
                  <div *ngFor="let a of assignments" class="group bg-white p-6 border border-gray-100 rounded-3xl hover:border-indigo-200 hover:shadow-lg transition-all duration-300">
                     <div class="flex flex-col md:flex-row justify-between md:items-center gap-4">
                        <div class="flex-grow">
                           <div class="flex items-center space-x-3 mb-2">
                             <h4 class="font-bold text-xl text-gray-800">{{a.title}}</h4>
                             <span *ngIf="getSubmission(a.id)" class="bg-green-100 text-green-700 text-[10px] uppercase font-black px-2 py-1 rounded-lg">SUBMITTED</span>
                           </div>
                           <p class="text-gray-600 leading-relaxed">{{a.description}}</p>
                           <div class="mt-4 flex flex-wrap gap-4">
                              <span class="text-xs font-bold text-red-500 flex items-center">
                                <i class="far fa-clock mr-1.5"></i> Due: {{ a.dueDate | date:'medium' }}
                              </span>
                              <span *ngIf="getSubmission(a.id)?.grade" class="text-xs font-bold text-indigo-600 flex items-center bg-indigo-50 px-3 py-1 rounded-full">
                                <i class="fas fa-star mr-1.5"></i> Grade: {{ getSubmission(a.id).grade }}
                              </span>
                           </div>
                        </div>
                        <button (click)="openSubmitForm(a)" 
                                [disabled]="!!getSubmission(a.id)?.grade"
                                class="inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-black rounded-2xl text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all disabled:opacity-50">
                          {{ getSubmission(a.id) ? 'Update' : 'Submit' }}
                        </button>
                     </div>
                  </div>
               </div>
               
               <!-- Announcements -->
               <div *ngIf="activeTab === 'announcements'" class="space-y-4">
                  <div *ngIf="announcements.length === 0" class="p-12 text-center text-gray-400 border-2 border-dashed rounded-3xl">
                    No announcements posted yet.
                  </div>
                  <div *ngFor="let a of announcements" class="p-6 bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-3xl">
                     <div class="flex justify-between items-center mb-4">
                        <h4 class="font-bold text-lg text-indigo-900 flex items-center">
                          <i class="fas fa-bullhorn mr-3 text-indigo-400"></i> {{a.title}}
                        </h4>
                        <span class="text-xs font-bold text-indigo-400">{{ a.createdAt | date:'mediumDate' }}</span>
                     </div>
                     <p class="text-indigo-800 whitespace-pre-wrap leading-relaxed">{{a.message}}</p>
                  </div>
               </div>
               
               <!-- Attendance -->
               <div *ngIf="activeTab === 'attendance'" class="space-y-4">
                  <div *ngIf="classAttendance.length === 0" class="p-12 text-center text-gray-400 border-2 border-dashed rounded-3xl">
                    No attendance history available.
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div *ngFor="let record of classAttendance" class="flex items-center justify-between p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
                       <span class="text-sm font-bold text-gray-700">{{ record.date | date:'longDate' }}</span>
                       <span class="px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest" 
                             [ngClass]="{
                                'bg-green-100 text-green-700': record.status === 'Present',
                                'bg-red-100 text-red-700': record.status === 'Absent',
                                'bg-yellow-100 text-yellow-700': record.status === 'Late'
                             }">{{ record.status }}</span>
                    </div>
                  </div>
               </div>
            </div>
        </div>
      </div>

      <!-- Submission Modal -->
      <div *ngIf="showSubmitForm" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" (click)="showSubmitForm = false"></div>
        <div class="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden relative transform transition-all animate-in zoom-in duration-300">
          <div class="bg-indigo-600 p-6 flex justify-between items-center">
            <h3 class="text-white text-xl font-bold flex items-center">
              <i class="fas fa-file-upload mr-3"></i> Submit: {{selectedAssignment?.title}}
            </h3>
            <button (click)="showSubmitForm = false" class="text-white/80 hover:text-white">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
          <div class="p-8 space-y-6">
            <div>
              <label class="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wide">Submission Content</label>
              <textarea [(ngModel)]="submissionText" rows="6" class="w-full border-gray-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all p-4" placeholder="Type your answer or project details here..."></textarea>
            </div>
            <div>
              <label class="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wide">Resource Link (Optional)</label>
              <div class="relative">
                <i class="fas fa-link absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input type="text" [(ngModel)]="submissionFileUrl" class="w-full border-gray-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all pl-12 py-3" placeholder="https://github.com/...">
              </div>
            </div>
          </div>
          <div class="p-8 bg-gray-50 flex justify-end space-x-3">
            <button (click)="showSubmitForm = false" class="px-6 py-3 font-bold text-gray-600 hover:text-gray-800">Cancel</button>
            <button (click)="submitAssignment()" class="px-8 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
              Commit Submission
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class StudentDashboardComponent implements OnInit {
  stats: any = null;
  studentId: number = 0;
  
  classes: any[] = [];
  selectedClassId: any = 0;
  activeTab: any = 'assignments';
  
  assignments: any[] = [];
  announcements: any[] = [];
  allAttendances: any[] = [];
  classAttendance: any[] = [];
  submissions: any[] = [];

  showSubmitForm = false;
  selectedAssignment: any = null;
  submissionText = '';
  submissionFileUrl = '';

  Number = Number; // Expose Number to template

  constructor(
    private apiService: ApiService,
    private tokenService: TokenService
  ) { }

  ngOnInit(): void {
    const user = this.tokenService.getUser();
    if (user) {
      this.studentId = Number(user.id);
      this.loadDashboardData();
    }
  }

  loadDashboardData() {
    if (!this.studentId) return;

    this.apiService.get<any>(`Dashboard/student/${this.studentId}`).subscribe({
      next: (data) => this.stats = data,
      error: (err) => console.error('Stats error', err)
    });
    
    this.apiService.get<any[]>(`Classes/student/${this.studentId}`).subscribe({
       next: (data) => this.classes = data,
       error: (err) => console.error('Classes error', err)
    });
    
    this.apiService.get<any[]>(`Attendance/student/${this.studentId}`).subscribe({
       next: (data) => {
         this.allAttendances = data;
         this.onClassSelected(); // Refresh filtered attendance if a class was already selected
       },
       error: (err) => console.error('Attendance error', err)
    });

    this.apiService.get<any[]>(`Submissions/student/${this.studentId}`).subscribe({
      next: (data) => this.submissions = data,
      error: (err) => console.error('Submissions error', err)
    });
  }

  onClassSelected() {
     const cid = Number(this.selectedClassId);
     if(cid === 0) return;
     
     this.apiService.get<any[]>(`Assignments/class/${cid}`).subscribe({
        next: (data) => this.assignments = data.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
        error: (err) => console.error(err)
     });
     
     this.apiService.get<any[]>(`Announcements/class/${cid}`).subscribe({
        next: (data) => this.announcements = data,
        error: (err) => console.error(err)
     });
     
     this.classAttendance = this.allAttendances.filter(a => Number(a.classId) === cid);
     this.classAttendance.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  getSubmission(assignmentId: any) {
    if (!this.submissions) return null;
    return this.submissions.find(s => Number(s.assignmentId) === Number(assignmentId));
  }

  openSubmitForm(assignment: any) {
    this.selectedAssignment = assignment;
    const existing = this.getSubmission(assignment.id);
    this.submissionText = existing?.textContent || '';
    this.submissionFileUrl = existing?.fileUrl || '';
    this.showSubmitForm = true;
  }



  submitAssignment() {
    if (!this.selectedAssignment || !this.studentId) return;

    const payload = {
      assignmentId: Number(this.selectedAssignment.id),
      studentId: Number(this.studentId),
      textContent: this.submissionText,
      fileUrl: this.submissionFileUrl
    };

    this.apiService.post('Submissions', payload).subscribe({
      next: () => {
        this.showSubmitForm = false;
        this.loadDashboardData();
        alert('Assignment submitted successfully!');
      },
      error: (err) => {
        console.error('Submission failed', err);
        alert('Failed to submit assignment.');
      }
    });
  }
}
