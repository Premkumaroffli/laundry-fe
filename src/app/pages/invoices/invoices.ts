import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttphandlerService } from '@fabsolution-fe/app/core/services/httphandler.service';
import { environment } from '@fabsolution-fe/environments/environment';
import { Router } from '@angular/router';
import { LaundryService } from '../../services/laundry.service';
import { NotificationService } from '../../services/notification.service';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-invoices-page',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './invoices.html',
    styleUrls: ['./invoices.css']
})
export class InvoicesPage implements OnInit {
    orders: any[] = [];
    isLoading = false;

    filters = {
        start_date: '',
        end_date: '',
        period: ''
    };

    constructor(
        private http: HttphandlerService,
        private router: Router,
        private cdr: ChangeDetectorRef,
        private notificationService: NotificationService,
        private laundryService: LaundryService
    ) { }

    ngOnInit() {
        this.setPeriod('month');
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

        this.filters.start_date = start.toISOString().split('T')[0];
        this.filters.end_date = today.toISOString().split('T')[0];
        this.loadCompletedOrders();
    }

    loadCompletedOrders() {
        this.isLoading = true;
        this.cdr.markForCheck();

        const params = `?start_date=${this.filters.start_date}&end_date=${this.filters.end_date}`;
        this.http.GET(`orders/completed${params}`).subscribe(
            (data: any) => {
                if (data && data.data) {
                    this.orders = data.data;
                }
                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error => {
                console.error('Error loading orders:', error);
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        );
    }

    printInvoice(orderId: number) {
        // Open print window using path location strategy
        const url = this.router.serializeUrl(
            this.router.createUrlTree(['/print-invoice', orderId])
        );
        window.open(url, '_blank');
    }

    // Hidden invoice data for PDF generation
    selectedInvoice: any = null;

    async shareInvoice(orderId: number) {
        this.isLoading = true;

        // 1. Fetch details
        this.laundryService.getOrderDetails(orderId).subscribe(async res => {
            if (res.status === 'success' && res.data) {
                // 2. Prepare data for hidden template
                this.selectedInvoice = {
                    ...res.data,
                    invoice_number: `INV-${String(res.data.id).padStart(6, '0')}`,
                    date: new Date(res.data.order_date).toLocaleDateString('en-GB'),
                    company: res.data.company || { name: 'Wsee Laundry', address: '', phone: '' },
                    items: res.data.items || [],
                    customer: res.data.customer || {}
                };

                // 3. Wait for view to update
                this.cdr.detectChanges();
                await new Promise(resolve => setTimeout(resolve, 100)); // Small delay for rendering

                // 4. Generate PDF
                if (navigator.share) {
                    try {
                        const element = document.getElementById('hidden-invoice-template');
                        if (!element) throw new Error('Template not found');

                        const canvas = await html2canvas(element, { scale: 2 });
                        const imgData = canvas.toDataURL('image/png');
                        const pdf = new jsPDF('p', 'mm', 'a4');
                        const imgProps = pdf.getImageProperties(imgData);
                        const pdfWidth = pdf.internal.pageSize.getWidth();
                        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

                        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                        const pdfBlob = pdf.output('blob');
                        const file = new File([pdfBlob], `Invoice_${this.selectedInvoice.invoice_number}.pdf`, { type: 'application/pdf' });

                        if (navigator.canShare && navigator.canShare({ files: [file] })) {
                            await navigator.share({
                                files: [file],
                                title: `Invoice ${this.selectedInvoice.invoice_number}`,
                                text: `Here is your invoice from ${this.selectedInvoice.company.name}.`
                            });
                            this.isLoading = false;
                            this.selectedInvoice = null; // Clean up
                            return;
                        }
                    } catch (err) {
                        console.error('Error sharing PDF:', err);
                    }
                }

                // 5. Fallback to Text
                const currentUrl = window.location.origin + this.router.serializeUrl(
                    this.router.createUrlTree(['/print-invoice', orderId])
                );
                const message = this.notificationService.getInvoiceMessage(this.selectedInvoice, currentUrl);
                if (this.selectedInvoice.customer && this.selectedInvoice.customer.phone) {
                    const link = this.notificationService.getWhatsAppLink(this.selectedInvoice.customer.phone, message);
                    window.open(link, '_blank');
                } else {
                    alert('Customer phone number is missing.');
                }

                this.isLoading = false;
                this.selectedInvoice = null;

            } else {
                alert('Could not fetch invoice details.');
                this.isLoading = false;
            }
        });
    }

    downloadCSV() {
        window.open(environment.apiUrl + '/orders/export', '_blank');
    }
}
