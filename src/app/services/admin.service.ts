import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, map, BehaviorSubject, tap } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/admin`;

    private userNavSubject = new BehaviorSubject<any[]>([]);
    userNav$ = this.userNavSubject.asObservable();

    getUsers(): Observable<any[]> {
        return this.http.get<any>(`${this.apiUrl}/users`).pipe(
            map(res => res.data)
        );
    }

    getMenuStructure(): Observable<any[]> {
        return this.http.get<any>(`${this.apiUrl}/menu_structure`).pipe(
            map(res => res.data)
        );
    }

    getUserRights(userId: number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/user_rights/${userId}`).pipe(
            map(res => res.data)
        );
    }

    saveUserRights(data: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/save_rights`, data).pipe(
            tap(() => {
                // Refresh nav structure reactively
                this.getUserNav().subscribe();
            })
        );
    }

    getUserNav(): Observable<any[]> {
        return this.http.get<any>(`${environment.mainApiUrl}/Masters/getSidenav`).pipe(
            map(res => {
                const data = res.data || res.result;
                return Array.isArray(data) ? data : (data?.nav_data || []);
            }),
            tap(data => {
                localStorage.setItem('user_nav', JSON.stringify(data));
                this.userNavSubject.next(data);
            })
        );
    }

    hasRouteAccess(url: string): boolean {
        // Get nav from subject or localStorage
        let nav = this.userNavSubject.value;
        if (!nav || nav.length === 0) {
            const savedNav = localStorage.getItem('user_nav');
            if (savedNav) {
                nav = JSON.parse(savedNav);
                this.userNavSubject.next(nav);
            }
        }

        if (!nav || nav.length === 0) return false;

        // Clean up current URL for comparison
        const currentUrl = url.split('?')[0].replace(/\/$/, '') || '/laundry/dashboard';

        // Check if currentUrl matches or is a sub-path of any allowed menu item
        return this.checkUrlInNav(nav, currentUrl);
    }

    private checkUrlInNav(items: any[], currentUrl: string): boolean {
        for (const list of items) {
            if (list.modelheader) {
                for (const header of list.modelheader) {
                    if (header.modelset) {
                        for (const set of header.modelset) {
                            if (this.isUrlMatch(set.model_url, currentUrl)) return true;

                            if (set.modelinner) {
                                for (const inner of set.modelinner) {
                                    if (this.isUrlMatch(inner.model_url, currentUrl)) return true;
                                }
                            }
                        }
                    }
                }
            }
        }

        return false;
    }

    private isUrlMatch(menuUrl: string, currentUrl: string): boolean {
        if (!menuUrl) return false;
        const normalizedMenu = menuUrl.replace(/\/$/, '');
        const normalizedCurrent = currentUrl.replace(/\/$/, '');

        // Exact match
        if (normalizedMenu === normalizedCurrent) return true;

        // Sub-path match (e.g., /laundry/orders/new matches /laundry/orders)
        if (normalizedCurrent.startsWith(normalizedMenu + '/')) return true;

        return false;
    }

    saveModule(data: any): Observable<any> {
        return this.http.post<any>(`${environment.mainApiUrl}/Modellist/saveModellist`, data);
    }

    saveHeader(data: any): Observable<any> {
        return this.http.post<any>(`${environment.mainApiUrl}/Modelheader/saveModelheader`, data);
    }

    saveMenuItem(data: any): Observable<any> {
        return this.http.post<any>(`${environment.mainApiUrl}/Modelset/saveModelset`, data);
    }

    deleteItem(table: string, id: number): Observable<any> {
        const controller = table.charAt(0).toUpperCase() + table.slice(1);
        const methodName = `delete${controller}`;
        return this.http.post<any>(`${environment.mainApiUrl}/${controller}/${methodName}`, { id });
    }
}
