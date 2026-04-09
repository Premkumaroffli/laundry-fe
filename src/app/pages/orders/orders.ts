import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { LaundryService } from '../../services/laundry.service';
import { NotificationService } from '../../services/notification.service';
import { HttphandlerService } from '@fabsolution-fe/app/core/services/httphandler.service';
import { environment } from '@fabsolution-fe/environments/environment';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-orders',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './orders.html',
    styleUrls: ['./orders.css'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrdersPage implements OnInit {
    orders: any[] = [];
    isLoading = false;

    filters = {
        start_date: '',
        end_date: '',
        period: ''
    };
    companyName: string = 'Wsee Laundry';

    constructor(
        private laundryService: LaundryService,
        private cdr: ChangeDetectorRef,
        private notificationService: NotificationService,
        private router: Router,
        private http: HttphandlerService,
    ) { }

    ngOnInit(): void {
        this.setPeriod('month');
        this.loadCompanySettings();
    }

    loadCompanySettings() {
        this.laundryService.getCompanySettings().subscribe(res => {
            if (res.status === 'success' && res.data?.name) {
                this.companyName = res.data.name;
                this.cdr.markForCheck();
            }
        });
    }

    private formatDate(date: Date): string {
        return date.getFullYear() + '-' +
            String(date.getMonth() + 1).padStart(2, '0') + '-' +
            String(date.getDate()).padStart(2, '0');
    }

    setPeriod(period: string) {
        this.filters.period = period;
        const today = new Date();
        let start = new Date();

        if (period === 'today') {
            start = today;
        } else if (period === 'week') {
            start.setDate(today.getDate() - 7);
        } else if (period === 'month') {
            start.setDate(today.getDate() - 30);
        } else if (period === 'year') {
            start.setFullYear(today.getFullYear() - 1);
        }

        this.filters.start_date = this.formatDate(start);
        this.filters.end_date = this.formatDate(today);
        this.loadOrders();
    }

    loadOrders() {
        this.isLoading = true;
        this.cdr.markForCheck();

        this.laundryService.getOrders(this.filters.start_date, this.filters.end_date).subscribe(res => {
            if (res.status === 'success') {
                this.orders = res.data;
                this.isLoading = false;
                this.cdr.markForCheck();
            } else {
                this.isLoading = false;
                this.cdr.markForCheck();
            }
        });
    }

    markAsComplete(order: any) {
        if (this.isLoading || !confirm('Are you sure you want to mark this order as completed/delivered?')) return;

        this.isLoading = true;
        this.cdr.markForCheck();

        this.laundryService.updateOrderStatus(order.id, 'delivered').subscribe({
            next: (res) => {
                if (res.status === 'success') {
                    this.loadOrders();
                } else {
                    this.isLoading = false;
                    this.cdr.markForCheck();
                }
            },
            error: () => {
                this.isLoading = false;
                this.cdr.markForCheck();
            }
        });
    }

    printInvoice(order: any) {
        const url = this.router.serializeUrl(
            this.router.createUrlTree(['/print-invoice', order.id])
        );
        window.open(url, '_blank');
    }

    printTags(order: any) {
        const url = this.router.serializeUrl(
            this.router.createUrlTree(['/print-tags', order.id])
        );
        window.open(url, '_blank');
    }

    notifyCustomer(order: any) {
        if (!order.customer_phone) {
            alert('Customer phone number is missing.');
            return;
        }

        // Fetch full order details to get items for the message
        this.isLoading = true;
        this.cdr.markForCheck();

        this.laundryService.getOrderDetails(order.id).subscribe({
            next: (res) => {
                this.isLoading = false;
                if (res.status === 'success') {
                    const fullOrder = res.data;
                    let message = '';
                    if (fullOrder.status === 'pending') {
                        // Pass the customer name as a string or a partial object
                        message = this.notificationService.getOrderPlacedMessage(fullOrder, fullOrder.customer_name || order.customer_name, this.companyName);
                    } else {
                        message = this.notificationService.getOrderStatusMessage(fullOrder, this.companyName);
                    }
                    const link = this.notificationService.getWhatsAppLink(order.customer_phone, message);
                    window.open(link, '_blank');
                } else {
                    this.notificationService.getOrderStatusMessage(order, this.companyName);
                    alert('Could not fetch full order details. Sending basic status update instead.');
                }
                this.cdr.markForCheck();
            },
            error: () => {
                this.isLoading = false;
                alert('An error occurred while fetching order details.');
                this.cdr.markForCheck();
            }
        });
    }

    getStatusClass(status: string) {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-700';
            case 'processing': return 'bg-blue-100 text-blue-700';
            case 'partially_completed': return 'bg-indigo-100 text-indigo-700';
            case 'completed': return 'bg-teal-100 text-teal-700';
            case 'ready_to_delivery': return 'bg-purple-100 text-purple-700';
            case 'delivered': return 'bg-green-100 text-green-700';
            case 'payment_received': return 'bg-emerald-100 text-emerald-700';
            case 'hold': return 'bg-orange-100 text-orange-700';
            case 'cancelled': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    }

    get pendingCount(): number {
        return this.orders.filter(o => o.status === 'pending').length;
    }

    get totalOrders(): number {
        return this.orders.length;
    }

    downloadCSV() {
        window.open(environment.apiUrl + '/orders/export', '_blank');
    }
}
