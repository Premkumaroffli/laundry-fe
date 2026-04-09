import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { HttpService } from './http.service';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private currentUserSubject = new BehaviorSubject<any>(null);
    currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpService) {
        // Initialize user from local storage
        const user = localStorage.getItem('fab_user');
        if (user) {
            this.currentUserSubject.next(JSON.parse(user));
        }
    }

    signup(data: any): Observable<any> {
        return this.http.POST('auth/signup', data);
    }

    login(data: any): Observable<any> {
        return this.http.POST('auth/login', data);
    }

    setUser(user: any) {
        localStorage.setItem('fab_user', JSON.stringify(user));
        this.currentUserSubject.next(user);
    }

    logout() {
        localStorage.removeItem('fab_token');
        localStorage.removeItem('fab_user');
        this.currentUserSubject.next(null);
    }

    isAuthenticated(): boolean {
        return !!localStorage.getItem('fab_token');
    }

    setupDatabase(): Observable<any> {
        return this.http.GET('setup');
    }
}
