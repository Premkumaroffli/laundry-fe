
import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class NotificationService {

    constructor() { }

    /**
     * Generates a WhatsApp Click-to-Chat link
     * @param phone The customer's phone number
     * @param message The message to pre-fill
     * @returns The full URL
     */
    getWhatsAppLink(phone: string, message: string): string {
        // Basic cleaning: remove non-digits
        let cleanPhone = phone.replace(/\D/g, '');

        // Add country code if missing (assuming India +91 for now based on context, or just prepend generic)
        // If length is 10, assume local mobile
        if (cleanPhone.length === 10) {
            cleanPhone = '91' + cleanPhone;
        }

        const encodedMessage = encodeURIComponent(message);
        return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
    }

    /**
     * Generates a template message based on order status
     * @param order The order object
     * @param companyName The name of the laundry company
     */
    getOrderStatusMessage(order: any, companyName: string = 'Wsee Laundry'): string {
        const orderId = `INV-${String(order.id).padStart(6, '0')}`;
        const customerName = order.customer_name || 'Customer';

        switch (order.status) {
            case 'pending':
                return `Hi ${customerName}, your order ${orderId} has been designated as Pending at ${companyName}. We will start processing it soon!`;
            case 'processing':
                return `Hi ${customerName}, your order ${orderId} is now being processed at ${companyName}.`;
            case 'partially_completed':
                return `Hi ${customerName}, some items of your order ${orderId} have been completed at ${companyName}. We are working on the rest!`;
            case 'completed':
                return `Hi ${customerName}, your order ${orderId} is now Completed at ${companyName}.`;
            case 'ready_to_delivery':
                return `Hi ${customerName}, good news! Your order ${orderId} is Ready for Delivery at ${companyName}. Total Amount: ₹${order.total_price}`;
            case 'delivered':
                return `Hi ${customerName}, thanks for choosing ${companyName}. Your order ${orderId} has been delivered. We hope to see you again!`;
            case 'payment_received':
                return `Hi ${customerName}, we have received your payment for order ${orderId} at ${companyName}. Thank you!`;
            case 'hold':
                return `Hi ${customerName}, your order ${orderId} is currently on Hold at ${companyName}. Please contact us for more info.`;
            case 'cancelled':
                return `Hi ${customerName}, your order ${orderId} has been cancelled. Please contact us for more details.`;
            default:
                return `Hi ${customerName}, here is an update regarding your order ${orderId}. Current status: ${order.status}`;
        }
    }

    /**
     * Generates a "Successfully Placed" message for new orders
     */
    getOrderPlacedMessage(order: any, customer: any, companyName: string = 'Wsee Laundry'): string {
        console.log('Generating WhatsApp message for:', { order, customer });
        const orderId = order.id || '...';

        let customerName = 'Customer';
        if (typeof customer === 'string') {
            customerName = customer;
        } else if (customer && typeof customer === 'object') {
            customerName = customer.name || customer.first_name || 'Customer';
        }

        const totalAmount = order.total_price || 0;

        // Calculate total items (pieces)
        let totalPieces = 0;

        if (order.items && Array.isArray(order.items)) {
            order.items.forEach((item: any) => {
                const isKg = item.item_type === 'order_per_kg' || item.unit === 'kg' || item.item_unit === 'kg';
                if (isKg) {
                    // For KG items, count pieces inside item_details
                    if (item.item_details && Array.isArray(item.item_details)) {
                        totalPieces += item.item_details.reduce((s: number, d: any) => s + (Number(d.quantity) || 0), 0);
                    }
                } else {
                    // For Qty items, just add the quantity
                    totalPieces += Number(item.quantity) || 0;
                }
            });
        }

        // Format date: 22 February 2026
        let deliveryDate = '...';
        if (order.delivery_date) {
            try {
                const dateObj = new Date(order.delivery_date);
                if (!isNaN(dateObj.getTime())) {
                    deliveryDate = dateObj.toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                    });
                }
            } catch (e) {
                deliveryDate = order.delivery_date;
            }
        }

        return `Hi ${customerName},

Your order #${orderId} has been successfully placed at ${companyName}.

*Order Details:*
- Subtotal: ₹${(Number(order.total_price) + Number(order.discount || 0)).toFixed(2)}
${Number(order.discount) > 0 ? '- Discount: ₹' + Number(order.discount).toFixed(2) + '\n' : ''}- Total Amount: ₹${totalAmount}
- Quantity: ${totalPieces} pieces
- Expected Delivery: ${deliveryDate}

If there are any changes after the store inspection, we will notify you promptly.

Thank you!`;
    }

    getInvoiceMessage(invoice: any, link: string): string {
        const header = `🧾 *INVOICE ${invoice.invoice_number}*`;
        const company = `${invoice.company.name}`;
        const date = `Date: ${invoice.date}`;

        let itemsList = '';
        invoice.items.forEach((item: any) => {
            itemsList += `\n- ${item.description} x${item.quantity}: ₹${item.amount}`;
        });

        const subtotal = `Subtotal: ₹${invoice.subtotal.toFixed(2)}`;
        const discountLine = invoice.discount > 0 ? `\nDiscount: -₹${invoice.discount.toFixed(2)}` : '';
        const total = `*Total: ₹${invoice.total_amount.toFixed(2)}*`;
        const status = `Status: ${invoice.payment_status}`;
        const footer = `Thank you for your business!`;

        // Combine all parts
        return `${header}\n${company}\n${date}\n\n*Items:*${itemsList}\n\n----------------\n${subtotal}${discountLine}\n${total}\n----------------\n${status}\n\nView details: ${link}\n\n${footer}`;
    }
}
