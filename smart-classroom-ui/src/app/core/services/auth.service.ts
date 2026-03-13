import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { TokenService } from './token.service';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    constructor(
        private apiService: ApiService,
        private tokenService: TokenService,
        private router: Router
    ) { }

    login(credentials: any): Observable<any> {
        return this.apiService.post('auth/login', credentials).pipe(
            tap((res: any) => {
                this.tokenService.setToken(res.token);
                this.tokenService.setUser(res.user);
            })
        );
    }

    register(userData: any): Observable<any> {
        return this.apiService.post('auth/register', userData);
    }

    logout(): void {
        this.tokenService.clear();
        this.router.navigate(['/login']);
    }

    isAuthenticated(): boolean {
        return !!this.tokenService.getToken();
    }

    hasRole(expectedRole: string): boolean {
        const role = this.tokenService.getRole();
        return role === expectedRole;
    }
}
