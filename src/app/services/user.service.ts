import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttphandlerService } from '@fabsolution-fe/app/core/services/httphandler.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '@fabsolution-fe/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    // Using HttpClient directly for upload as HttphandlerService might wrap things differently or we need FormData
    private apiUrl = `${environment.apiUrl}/profile`;

    constructor(private http: HttphandlerService, private httpClient: HttpClient) { }

    getProfile(): Observable<any> {
        return this.http.GET('profile');
    }

    updateProfile(data: any): Observable<any> {
        return this.http.POST('profile/update', data);
    }

    uploadAvatar(file: File): Observable<any> {
        const formData = new FormData();
        formData.append('avatar', file);

        // Using httpClient directly to let browser set Content-Type 'multipart/form-data' with boundary
        return this.httpClient.post(`${this.apiUrl}/upload_avatar`, formData);
    }
}
