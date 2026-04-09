import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { LaundryService } from '../../../services/laundry.service';
import { NotificationService } from '../../../services/notification.service';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

@Component({
    selector: 'app-invoice-print',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './invoice-print.html',
    styleUrls: ['./invoice-print.css']
})
export class InvoicePrintComponent implements OnInit {
    invoice: any = null;
    isLoading = true;
    chunkedItems: any[][] = [];

    constructor(
        private route: ActivatedRoute,
        private laundryService: LaundryService,
        private notificationService: NotificationService
    ) { }

    ngOnInit() {
        // Get ID from URL
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadInvoice(id);
        } else {
            // Fallback for testing/dev
            this.handleError();
        }
    }

    loadInvoice(id: string) {
        // Fetch order details (company info is now included)
        this.laundryService.getOrderDetails(Number(id)).subscribe({
            next: (res) => {
                if (res.status === 'success' && res.data) {
                    const data = res.data;
                    const company = data.company || {};

                    const items = this.flattenOrderItems(data.items);
                    this.invoice = {
                        company: {
                            name: company.name || 'Wsee Laundry',
                            address: company.address || 'Street Address, City',
                            phone: company.phone || '',
                            email: company.email || '',
                            website: company.website || '',
                            tax_id: company.tax_id || ''
                        },
                        invoice_number: `INV-${String(data.id).padStart(6, '0')}`,
                        date: new Date(data.order_date).toLocaleDateString('en-GB', {
                            day: '2-digit', month: 'short', year: 'numeric'
                        }),
                        due_date: data.delivery_date ? new Date(data.delivery_date).toLocaleDateString('en-GB', {
                            day: '2-digit', month: 'short', year: 'numeric'
                        }) : 'N/A',
                        customer: {
                            name: data.customer.name,
                            phone: data.customer.phone,
                            email: data.customer.email || 'N/A',
                            address: data.customer.address || 'N/A'
                        },
                        status: data.status,
                        payment_status: data.payment_status,
                        items: items,
                        discount: Number(data.discount || 0),
                        subtotal: items.reduce((sum: number, item: any) => {
                            const val = Number(item.amount);
                            return sum + (isNaN(val) ? 0 : val);
                        }, 0),
                        total_amount: Number(data.total_price || 0)
                    };

                    this.chunkedItems = this.chunkArray(this.invoice.items, 10);
                    this.isLoading = false;
                } else {
                    this.handleError();
                }
            },
            error: (err) => {
                console.error(err);
                this.handleError();
            }
        });
    }

    private flattenOrderItems(dataItems: any[]): any[] {
        const flattened: any[] = [];
        dataItems.forEach((service: any) => {
            const isKg = service.unit === 'kg';
            const details = service.item_details || [];

            if (isKg) {
                // For KG: Combine item names into the service description
                const itemNames = details.map((item: any) => item.name).join(', ');
                flattened.push({
                    description: `${service.service_name} (${itemNames})`,
                    quantity: `${Number(service.quantity || 0).toFixed(2)} KG`,
                    rate: Number(service.price || 0).toFixed(2),
                    amount: Number(service.subtotal || 0).toFixed(2)
                });
            } else {
                // For Qty: Each service entry is already item-wise
                if (details.length > 0) {
                    details.forEach((item: any) => {
                        const qty = Number(item.quantity || 0);
                        const rate = Number(item.price || service.price || 0);
                        // IMPORTANT: Use the actual calculated amount from the item
                        const amount = qty * rate;

                        flattened.push({
                            description: `${item.name} (${service.service_name})`,
                            quantity: qty,
                            rate: rate.toFixed(2),
                            amount: amount.toFixed(2)
                        });
                    });
                } else {
                    // Fallback for custom entries
                    flattened.push({
                        description: service.service_name,
                        quantity: Number(service.quantity || 0),
                        rate: Number(service.price || 0).toFixed(2),
                        amount: Number(service.subtotal || 0).toFixed(2)
                    });
                }
            }
        });
        return flattened;
    }

    async shareInvoice() {
        if (!this.invoice) return;

        // Try to share as PDF on mobile
        if (navigator.share) {
            this.isLoading = true; // Show spinner while generating
            try {
                const element = document.querySelector('.invoice-content') as HTMLElement;
                if (!element) throw new Error('Invoice element not found');

                const canvas = await html2canvas(element, { scale: 2 });
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('p', 'mm', 'a4');
                const imgProps = pdf.getImageProperties(imgData);
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                const pdfBlob = pdf.output('blob');
                const file = new File([pdfBlob], `Invoice_${this.invoice.invoice_number}.pdf`, { type: 'application/pdf' });

                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share({
                        files: [file],
                        title: `Invoice ${this.invoice.invoice_number}`,
                        text: `Here is your invoice from ${this.invoice.company.name}.`
                    });
                    this.isLoading = false;
                    return;
                }
            } catch (err) {
                console.error('Error sharing PDF:', err);
                // Fallback to text if PDF share fails
            } finally {
                this.isLoading = false;
            }
        }

        // Fallback: Text Receipt (WhatsApp Click-to-Chat)
        const currentUrl = window.location.href;
        const message = this.notificationService.getInvoiceMessage(
            this.invoice,
            currentUrl
        );

        const phone = this.invoice.customer.phone;
        if (!phone) {
            alert('Customer phone number is missing.');
            return;
        }

        const link = this.notificationService.getWhatsAppLink(phone, message);
        window.open(link, '_blank');
    }

    private chunkArray(array: any[], size: number): any[][] {
        const chunked = [];
        for (let i = 0; i < array.length; i += size) {
            chunked.push(array.slice(i, i + size));
        }
        return chunked;
    }

    handleError() {
        this.isLoading = false;
        alert('Could not load invoice data.');
    }
}
