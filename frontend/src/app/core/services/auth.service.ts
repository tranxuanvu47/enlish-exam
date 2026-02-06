import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface User {
    id: string;
    email: string;
    name?: string;
    role: string;
    accessToken?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private apiUrl = 'http://localhost:3000/auth';

    private currentUserSubject = new BehaviorSubject<User | null>(null);
    currentUser$ = this.currentUserSubject.asObservable();

    constructor() {
        this.checkForToken();
    }

    private checkForToken() {
        const token = localStorage.getItem('access_token');
        const userStr = localStorage.getItem('user_info');
        if (token && userStr) {
            try {
                const user = JSON.parse(userStr);
                this.currentUserSubject.next({ ...user, accessToken: token });
            } catch (e) {
                console.error('Error parsing user info', e);
                this.logout();
            }
        }
    }

    login(credentials: { email: string; password: string }) {
        return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
            tap(response => {
                if (response.accessToken) {
                    localStorage.setItem('access_token', response.accessToken);

                    // Decode token or fetch user profile? 
                    // For now, let's assume we decode or simple store what we have.
                    // Since the backend login response currently only checks password and returns token,
                    // we might need to fetch profile or decode token.
                    // But to keep it simple as per request, let's assume we can get user info or just store email for now.
                    // Wait, the backend Login return { accessToken }. 
                    // We should probably decode the token to get the user info details like role/name if possible 
                    // OR fetch a /profile endpoint.
                    // But let's verify backend Login response first. 
                    // The backend `auth.service.ts` returns `{ accessToken: ... }`.
                    // The payload in `jwt.strategy.ts` has `{ id, email, role }`.

                    // Let's decode the JWT manually since we don't have jwt-decode installed yet (maybe).
                    // actually, we can simpler just store the email for display if we decode it.
                    const payload = JSON.parse(atob(response.accessToken.split('.')[1]));
                    const user: User = {
                        id: payload.sub,
                        email: payload.email,
                        role: payload.role,
                        accessToken: response.accessToken
                    };

                    localStorage.setItem('user_info', JSON.stringify(user));
                    this.currentUserSubject.next(user);
                }
            })
        );
    }

    logout() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_info');
        this.currentUserSubject.next(null);
        this.router.navigate(['/']);
    }
}
