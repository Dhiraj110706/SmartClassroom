import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { NavbarComponent } from '../../../shared/layout/navbar/navbar.component';

@Component({
  selector: 'app-announcements',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-bold text-gray-900">Class Announcements</h1>
        <button (click)="showCreateModal = true" class="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">New Announcement</button>
      </div>

      <!-- Class Filter -->
      <div class="mb-6 bg-white p-4 shadow rounded-lg border-l-4 border-indigo-500">
         <label class="block text-sm font-medium text-gray-700 mb-2">Filter by Class</label>
         <select [(ngModel)]="selectedClassId" (change)="loadAnnouncements()" class="w-full md:w-1/3 border-gray-300 rounded shadow-sm py-2 px-3">
            <option [value]="0">-- Select a Class --</option>
            <option *ngFor="let cls of classes" [value]="cls.id">{{ cls.className }}</option>
         </select>
      </div>

      <!-- Announcements List -->
      <div class="space-y-4">
        <div *ngIf="selectedClassId === 0" class="text-center py-10 text-gray-500 bg-white rounded shadow">
          Please select a class to view its announcements.
        </div>
        
        <div *ngIf="selectedClassId !== 0 && announcements.length === 0" class="text-center py-10 text-gray-500 bg-white rounded shadow">
          No announcements found for this class.
        </div>

        <div *ngFor="let ann of announcements" class="bg-white p-6 shadow rounded-lg relative">
          <div class="flex justify-between items-start">
             <h2 class="text-xl font-bold text-gray-800">{{ ann.title }}</h2>
             <span class="text-sm text-gray-500">{{ ann.createdAt | date:'medium' }}</span>
          </div>
          <p class="mt-4 text-gray-600 whitespace-pre-wrap">{{ ann.message }}</p>
        </div>
      </div>

      <!-- Create Modal -->
      <div *ngIf="showCreateModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center z-50">
        <div class="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
          <h2 class="text-2xl font-bold mb-4">Post New Announcement</h2>
          
          <div class="mb-4">
            <label class="block text-gray-700 text-sm font-bold mb-2">Target Class</label>
            <select [(ngModel)]="newAnnouncement.classId" class="w-full px-3 py-2 border rounded shadow-sm">
               <option [value]="0">-- Select Class --</option>
               <option *ngFor="let cls of classes" [value]="cls.id">{{ cls.className }}</option>
            </select>
          </div>
          
          <div class="mb-4">
            <label class="block text-gray-700 text-sm font-bold mb-2">Title</label>
            <input [(ngModel)]="newAnnouncement.title" type="text" class="w-full px-3 py-2 border rounded shadow-sm" placeholder="e.g. Exam Next Week">
          </div>
          
          <div class="mb-6">
            <label class="block text-gray-700 text-sm font-bold mb-2">Message</label>
            <textarea [(ngModel)]="newAnnouncement.message" rows="5" class="w-full px-3 py-2 border rounded shadow-sm" placeholder="Write your announcement here..."></textarea>
          </div>

          <div class="flex justify-end space-x-2">
            <button (click)="showCreateModal = false" class="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400">Cancel</button>
            <button (click)="createAnnouncement()" [disabled]="!isFormValid()" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">Post Announcement</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AnnouncementsComponent implements OnInit {
  classes: any[] = [];
  announcements: any[] = [];
  teacherId: number = 0;
  
  selectedClassId: number = 0;
  showCreateModal = false;
  
  newAnnouncement = {
    classId: 0,
    title: '',
    message: ''
  };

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
        this.classes = data.filter(c => c.teacherId === this.teacherId);
        // If they only have one class or want to auto-select, you could do it here
      },
      error: (err) => console.error(err)
    });
  }

  loadAnnouncements() {
    if(!this.selectedClassId || this.selectedClassId === 0) {
       this.announcements = [];
       return;
    }
    this.apiService.get<any[]>(`Announcements/class/${this.selectedClassId}`).subscribe({
      next: (data) => this.announcements = data,
      error: (err) => console.error(err)
    });
  }

  isFormValid() {
    return this.newAnnouncement.classId > 0 && 
           this.newAnnouncement.title.trim().length > 0 && 
           this.newAnnouncement.message.trim().length > 0;
  }

  createAnnouncement() {
    if (!this.isFormValid()) return;
    
    const body = {
       title: this.newAnnouncement.title,
       message: this.newAnnouncement.message,
       classId: Number(this.newAnnouncement.classId),
       createdByTeacherId: this.teacherId
    };
    
    this.apiService.post('Announcements', body).subscribe({
      next: () => {
        this.showCreateModal = false;
        
        // If the created announcement belongs to the currently viewed class, refresh the list
        if(Number(this.newAnnouncement.classId) === Number(this.selectedClassId)) {
           this.loadAnnouncements();
        }
        
        // Reset form
        this.newAnnouncement = { classId: 0, title: '', message: '' };
        alert('Announcement posted successfully!');
      },
      error: (err) => {
        console.error(err);
        alert('Could not create announcement.');
      }
    });
  }
}
