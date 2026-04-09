
// Mocking service file content in my thought before tool call
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttphandlerService } from './httphandler.service';

@Injectable({
    providedIn: 'root'
})
export class LaundryService {
    private companySettings: any = null;

    constructor(private http: HttphandlerService) { }

    // Services
    getServices(): Observable<any> {
        return this.http.GET('services');
    }
    saveService(data: any): Observable<any> {
        return this.http.POST('services/save', data);
    }
    deleteService(id: number): Observable<any> {
        return this.http.GET(`services/delete/${id}`);
    }

    // Customers
    getCustomers(): Observable<any> {
        return this.http.GET('customers');
    }
    saveCustomer(data: any): Observable<any> {
        return this.http.POST('customers/save', data);
    }
    deleteCustomer(id: number): Observable<any> {
        return this.http.GET(`customers/delete/${id}`);
    }

    // Orders
    getOrders(startDate?: string, endDate?: string): Observable<any> {
        let params = '';
        if (startDate && endDate) {
            params = `?start_date=${startDate}&end_date=${endDate}`;
        }
        return this.http.GET(`orders${params}`);
    }
    getOrderDetails(id: number): Observable<any> {
        return this.http.GET(`orders/details/${id}`);
    }
    saveOrder(data: any): Observable<any> {
        return this.http.POST('orders/save', data);
    }
    updateOrderStatus(id: number, status: string): Observable<any> {
        return this.http.POST('orders/update_status', { id, status });
    }

    // Company Settings
    getCompanySettings(): Observable<any> {
        return new Observable(observer => {
            this.http.GET('company/get').subscribe({
                next: (res) => {
                    if (res && res.data) {
                        this.companySettings = res.data;
                    }
                    observer.next(res);
                    observer.complete();
                },
                error: (err) => {
                    observer.error(err);
                }
            });
        });
    }

    saveCompanySettings(data: any): Observable<any> {
        return new Observable(observer => {
            this.http.POST('company/save', data).subscribe({
                next: (res) => {
                    this.companySettings = data;
                    observer.next(res);
                    observer.complete();
                },
                error: (err) => {
                    observer.error(err);
                }
            });
        });
    }

    getCachedTimezone(): string {
        return this.companySettings?.timezone || 'UTC';
    }

    // Items
    getItems(): Observable<any> {
        return this.http.GET('items');
    }
    saveItem(data: any): Observable<any> {
        return this.http.POST('items/save', data);
    }
    deleteItem(id: number): Observable<any> {
        return this.http.GET(`items/delete/${id}`);
    }

    // Item Types
    getItemTypes(): Observable<any> {
        return this.http.GET('items/types');
    }
    saveItemType(data: any): Observable<any> {
        return this.http.POST('items/save_type', data);
    }
    deleteItemType(id: number): Observable<any> {
        return this.http.GET(`items/delete_type/${id}`);
    }

    // Item Categories
    getItemCategories(): Observable<any> {
        return this.http.GET('items/categories');
    }
    saveItemCategory(data: any): Observable<any> {
        return this.http.POST('items/save_category', data);
    }
    deleteItemCategory(id: number): Observable<any> {
        return this.http.GET(`items/delete_category/${id}`);
    }
}
