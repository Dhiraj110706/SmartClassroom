import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TokenService } from '../../../core/services/token.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <nav class="bg-indigo-600">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center">
            <div class="shrink-0 text-white font-bold text-xl">
              Smart Classroom
            </div>
            <div class="hidden md:block">
              <div class="ml-10 flex items-baseline space-x-4">
                <a *ngIf="role === 'Teacher'" routerLink="/teacher" class="text-white hover:bg-indigo-500 px-3 py-2 rounded-md font-medium">Dashboard</a>
                <a *ngIf="role === 'Student'" routerLink="/student" class="text-white hover:bg-indigo-500 px-3 py-2 rounded-md font-medium">Dashboard</a>
              </div>
            </div>
          </div>
          <div class="hidden md:block">
            <div class="ml-4 flex items-center md:ml-6 text-white">
              <span class="mr-4">{{userName}} ({{role}})</span>
              <button (click)="logout()" class="hover:bg-indigo-500 px-3 py-2 rounded-md font-medium">Logout</button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  role: string | null = null;
  userName = '';

  constructor(
    private authService: AuthService,
    private tokenService: TokenService
  ) { }

  ngOnInit(): void {
    const user = this.tokenService.getUser();
    if (user) {
      this.role = user.role;
      this.userName = user.name;
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
