import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { LoaderService } from './loader.service';

@Injectable({
    providedIn: 'root'
})
export class HttpService {
    public apiUrl = environment.apiUrl;
    private validateUrl = this.apiUrl;

    constructor(private http: HttpClient, private loaderService: LoaderService) { }

    POST(url: string, data: any): Observable<any> {
        this.loaderService.show();
        return this.http.post(`${this.validateUrl}/${url}`, data).pipe(
            finalize(() => this.loaderService.hide())
        );
    }

    GET(url: string, params: any = {}): Observable<any> {
        this.loaderService.show();
        let httpParams = new HttpParams();
        for (const key in params) {
            if (params.hasOwnProperty(key)) {
                httpParams = httpParams.set(key, params[key]);
            }
        }
        return this.http.get(`${this.validateUrl}/${url}`, { params: httpParams }).pipe(
            finalize(() => this.loaderService.hide())
        );
    }
}
