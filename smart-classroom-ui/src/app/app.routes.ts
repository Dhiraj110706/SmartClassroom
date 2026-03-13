import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';

import { TeacherDashboardComponent } from './features/teacher/teacher-dashboard/teacher-dashboard.component';
import { StudentDashboardComponent } from './features/student/student-dashboard/student-dashboard.component';
import { authGuard, roleGuard } from './core/guards/auth.guard';

import { ClassesComponent } from './features/teacher/classes/classes.component';
import { AttendanceComponent } from './features/teacher/attendance/attendance.component';
import { AssignmentsComponent } from './features/teacher/assignments/assignments.component';
import { AnnouncementsComponent } from './features/teacher/announcements/announcements.component';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },


    {
        path: 'teacher',
        component: TeacherDashboardComponent,
        canActivate: [authGuard, roleGuard],
        data: { role: 'Teacher' }
    },
    {
        path: 'teacher/classes',
        component: ClassesComponent,
        canActivate: [authGuard, roleGuard],
        data: { role: 'Teacher' }
    },
    {
        path: 'teacher/attendance',
        component: AttendanceComponent,
        canActivate: [authGuard, roleGuard],
        data: { role: 'Teacher' }
    },
    {
        path: 'teacher/assignments',
        component: AssignmentsComponent,
        canActivate: [authGuard, roleGuard],
        data: { role: 'Teacher' }
    },
    {
        path: 'teacher/announcements',
        component: AnnouncementsComponent,
        canActivate: [authGuard, roleGuard],
        data: { role: 'Teacher' }
    },
    {
        path: 'student',
        component: StudentDashboardComponent,
        canActivate: [authGuard, roleGuard],
        data: { role: 'Student' }
    },
    { path: '**', redirectTo: 'login' }
];
