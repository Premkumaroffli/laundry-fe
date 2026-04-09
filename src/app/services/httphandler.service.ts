import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '@fabsolution-fe/app/core/services/local-stroage.service';
import { ProgressBarService } from '@fabsolution-fe/app/shared/components/progress-bar/progress-bar.service';

@Injectable({
    providedIn: 'root'
})
export class HttphandlerService {

    constructor(
        private http: HttpClient,
        private router: Router,
        private localStorageService: LocalStorageService,
        private progressBarService: ProgressBarService
    ) { }

    GET(path: string): Observable<any> {
        let accesstoken = this.localStorageService.getItem('token');
        let headers = new HttpHeaders(accesstoken ? { "Authorization": `Bearer ${accesstoken}` } : {});
        let url = `${environment.apiUrl}/${path}`;

        return this.http.get(url, { headers });
    }

    POST(path: string, data: any, options?: any): Observable<any> {
        let accesstoken = this.localStorageService.getItem('token');
        let headers = new HttpHeaders(accesstoken ? { "Authorization": `Bearer ${accesstoken}` } : {});
        let url = `${environment.apiUrl}/${path}`;

        this.progressBarService.show();
        return new Observable(observer => {
            this.http.post(url, data, { headers: headers }).subscribe({
                next: (res) => {
                    this.progressBarService.hide();
                    observer.next(res);
                    observer.complete();
                },
                error: (err) => {
                    this.progressBarService.hide();
                    observer.error(err);
                }
            });
        });
    }

    // Simplified version of other methods as needed
}
