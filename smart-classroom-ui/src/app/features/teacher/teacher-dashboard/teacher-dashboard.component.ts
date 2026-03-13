import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { NavbarComponent } from '../../../shared/layout/navbar/navbar.component';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [NavbarComponent, CommonModule, RouterLink],
  template: `
    <app-navbar></app-navbar>
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-6">Teacher Dashboard</h1>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <dt class="text-sm font-medium text-gray-500 truncate">My Students</dt>
            <dd class="mt-1 text-3xl font-semibold text-gray-900">{{stats?.totalStudents || 0}}</dd>
          </div>
        </div>
        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <dt class="text-sm font-medium text-gray-500 truncate">Pending Assignments to be graded</dt>
            <dd class="mt-1 text-3xl font-semibold text-gray-900">{{stats?.pendingAssignments || 0}}</dd>
          </div>
        </div>
      </div>
      
      <div class="mt-8">
        <h2 class="text-xl font-bold mb-4">Teacher Tools</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
           <a routerLink="/teacher/classes" class="text-center block bg-indigo-100 text-indigo-700 p-4 rounded-lg font-medium hover:bg-indigo-200 cursor-pointer">Classes</a>
           <a routerLink="/teacher/assignments" class="text-center block bg-indigo-100 text-indigo-700 p-4 rounded-lg font-medium hover:bg-indigo-200 cursor-pointer">Assignments</a>
           <a routerLink="/teacher/attendance" class="text-center block bg-indigo-100 text-indigo-700 p-4 rounded-lg font-medium hover:bg-indigo-200 cursor-pointer">Attendance</a>
           <a routerLink="/teacher/announcements" class="text-center block bg-indigo-100 text-indigo-700 p-4 rounded-lg font-medium hover:bg-indigo-200 cursor-pointer">Announcements</a>
        </div>
      </div>
    </div>
  `
})
export class TeacherDashboardComponent implements OnInit {
  stats: any = null;

  constructor(
    private apiService: ApiService,
    private tokenService: TokenService
  ) { }

  ngOnInit(): void {
    const user = this.tokenService.getUser();
    if (user) {
      this.apiService.get<any>(`Dashboard/teacher/${user.id}`).subscribe({
        next: (data) => this.stats = data,
        error: (err) => console.error('Failed to load stats', err)
      });
    }
  }
}
