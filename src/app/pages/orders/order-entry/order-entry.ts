import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { LaundryService } from '../../../services/laundry.service';
import { TextInput } from '@fabsolution-fe/app/@egret/custom/text-input/text-input';
import { SelectInput } from '@fabsolution-fe/app/@egret/custom/select-input/select-input';
import { NumberInput } from '@fabsolution-fe/app/@egret/custom/number-input/number-input';
import { NotificationService } from '../../../services/notification.service';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { DateInput } from '@fabsolution-fe/app/@egret/custom/date-input/date-input';
import { CustomerModalComponent } from '../../customers/customer-modal/customer-modal';

@Component({
    selector: 'app-order-entry',
    standalone: true,
    imports: [CommonModule, FormsModule, CustomerModalComponent, ReactiveFormsModule, TextInput, SelectInput, NumberInput, DateInput, RouterModule],
    templateUrl: './order-entry.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrderEntryPage implements OnInit {
    customers: any[] = [];
    services: any[] = [];
    allAvailableItems: any[] = [];
    itemTypes: any[] = [];
    categories: any[] = [];
    subtotal: number = 0;

    orderForm: FormGroup;
    isSaving = false;
    isEditing = false;
    editingId: number | null = null;

    showCustomerModal = false;

    activeToggle: 'Qty' | 'Kgs' = 'Qty';
    companyName: string = 'Wsee Laundry';
    activeServiceIdQty: number | null = null;
    activeServiceIdKg: number | null = null;

    statusOptions = [
        { id: 'pending', name: 'Pending' },
        { id: 'processing', name: 'Processing' },
        { id: 'partially_completed', name: 'Partially completed' },
        { id: 'completed', name: 'Completed' },
        { id: 'ready_to_delivery', name: 'Ready to Delivery' },
        { id: 'delivered', name: 'Delivered' },
        { id: 'payment_received', name: 'Payment Received' },
        { id: 'hold', name: 'Hold' },
        { id: 'cancelled', name: 'Cancelled' }
    ];

    constructor(
        private laundryService: LaundryService,
        private fb: FormBuilder,
        private cdr: ChangeDetectorRef,
        private router: Router,
        private route: ActivatedRoute,
        private notificationService: NotificationService
    ) {
        this.orderForm = this.fb.group({
            customer_id: [null, Validators.required],
            total_price: [0],
            discount: [0],
            status: ['pending'],
            payment_status: ['unpaid'],
            delivery_date: [this.getTodayDate(), Validators.required],
            items: this.fb.array([])
        });
    }

    private getTodayDate(): string {
        const d = new Date();
        return d.getFullYear() + '-' +
            String(d.getMonth() + 1).padStart(2, '0') + '-' +
            String(d.getDate()).padStart(2, '0');
    }

    ngOnInit(): void {
        this.loadInitialData();
        this.route.params.subscribe(params => {
            if (params['id']) {
                this.isEditing = true;
                this.editingId = +params['id'];
                this.loadOrderForEditing(this.editingId);
            } else {
                // Default value already set in constructor
            }
        });
    }

    loadInitialData() {
        this.laundryService.getCustomers().subscribe(res => {
            if (res.status === 'success') {
                this.customers = res.data;
                this.cdr.markForCheck();
            }
        });
        this.laundryService.getServices().subscribe(res => {
            if (res.status === 'success') {
                this.services = res.data;
                this.cdr.markForCheck();
            }
        });
        this.laundryService.getItems().subscribe(res => {
            if (res.status === 'success') {
                this.allAvailableItems = res.data;
                this.cdr.markForCheck();
            }
        });
        this.laundryService.getItemTypes().subscribe(res => {
            if (res.status === 'success') {
                this.itemTypes = res.data.filter((t: any) => t.status == 1);

                // If current toggle is disabled, switch to first available
                if (!this.isTypeActive('order_per_qty') && this.activeToggle === 'Qty') {
                    if (this.isTypeActive('order_per_kg')) {
                        this.activeToggle = 'Kgs';
                    }
                }
                this.cdr.markForCheck();
            }
        });
        this.laundryService.getItemCategories().subscribe(res => {
            if (res.status === 'success') {
                this.categories = res.data;
                this.cdr.markForCheck();
            }
        });
        this.laundryService.getCompanySettings().subscribe(res => {
            if (res && res.data && res.data.name) {
                this.companyName = res.data.name;
                this.cdr.markForCheck();
            }
        });
    }

    loadOrderForEditing(id: number) {
        this.laundryService.getOrderDetails(id).subscribe(res => {
            if (res.status === 'success') {
                const data = res.data;
                this.orderForm.patchValue({
                    customer_id: data.customer_id,
                    status: data.status,
                    payment_status: data.payment_status,
                    delivery_date: data.delivery_date ? data.delivery_date.split(/[T ]/)[0] : '',
                    total_price: Number(data.total_price || 0),
                    discount: Number(data.discount || 0)
                });

                this.items.clear();
                data.items.forEach((item: any) => {
                    const rowType = item.unit === 'kg' ? 'order_per_kg' : 'order_per_qty';
                    const isQty = rowType === 'order_per_qty';

                    const itemGroup = this.fb.group({
                        item_type: [rowType, Validators.required],
                        service_id: [item.service_id, Validators.required],
                        item_id: [isQty ? (item.item_details?.[0]?.id || null) : null],
                        item_details: [item.item_details || []],
                        quantity: [item.quantity, [Validators.required, Validators.min(0.01)]],
                        price: [item.price],
                        subtotal: [item.subtotal]
                    });
                    this.items.push(itemGroup);

                    // Initialize active service IDs for the selection grid
                    if (isQty && !this.activeServiceIdQty) {
                        this.activeServiceIdQty = item.service_id;
                    } else if (!isQty && !this.activeServiceIdKg) {
                        this.activeServiceIdKg = item.service_id;
                    }
                });
                this.calculateTotal(); // Initialize subtotal and final prices
                this.cdr.markForCheck();
            }
        });
    }

    removeItemFromRow(rowIndex: number, itemId: number) {
        const row = this.items.at(rowIndex);
        let details = [...(row.get('item_details')?.value || [])];
        const itemIndex = details.findIndex((i: any) => i.id === itemId);

        if (itemIndex > -1) {
            details.splice(itemIndex, 1);
            row.patchValue({ item_details: details });

            if (row.get('item_type')?.value === 'order_per_qty') {
                const newPrice = details.reduce((sum: number, i: any) => sum + ((i.price || 0) * i.quantity), 0);
                row.patchValue({ price: newPrice });
            }
            this.calculateSubtotal(rowIndex);
        }
        this.cdr.detectChanges();
    }

    get items() {
        return this.orderForm.get('items') as FormArray;
    }

    get hasEmptyServices(): boolean {
        const controls = this.items?.controls || [];
        if (controls.length === 0) return false;

        return controls.some(ctrl => {
            const details = ctrl.get('item_details')?.value;
            return !Array.isArray(details) || details.length === 0;
        });
    }

    addItem() {
        const itemForm = this.fb.group({
            item_type: ['order_per_qty', Validators.required],
            service_id: [null, Validators.required],
            item_id: [null],
            item_details: [[]],
            quantity: [1, [Validators.required, Validators.min(0.01)]],
            price: [0],
            subtotal: [0]
        });
        this.items.push(itemForm);
        this.cdr.detectChanges();
    }

    removeItem(index: number) {
        this.items.removeAt(index);
        this.calculateTotal();
        this.cdr.detectChanges();
    }

    getItemPrice(item: any, serviceId: any): number {
        if (!item || !serviceId) return item?.price || 0;

        // Find if this item has a specific rate for the selected service
        const rate = item.service_rates?.find((r: any) => r.service_id == serviceId);
        return rate ? rate.price : (item.price || 0);
    }

    addItemFromGrid(item: any, type: string = 'order_per_qty') {
        const activeId = type === 'order_per_qty' ? this.activeServiceIdQty : this.activeServiceIdKg;

        if (!activeId) {
            // If no active service, find/create the first one for this type
            const serviceType = type === 'order_per_qty' ? 'qty' : 'kg';
            const firstService = this.getServicesByUnit(serviceType)[0];
            if (firstService) {
                this.addServiceFromGrid(firstService);
                this.cdr.detectChanges();
                // Recursively call after setting active
                this.addItemFromGrid(item, type);
            }
            return;
        }

        // Find the specific row for the active service (and item for Qty orders)
        let rowIndex = this.items.controls.findIndex(ctrl => {
            const isSameService = ctrl.get('service_id')?.value == activeId;
            const isSameType = ctrl.get('item_type')?.value === type;

            if (type === 'order_per_qty') {
                return isSameType && isSameService && ctrl.get('item_id')?.value == item.id;
            }
            return isSameType && isSameService;
        });

        if (rowIndex === -1 && activeId) {
            const service = this.services.find(s => s.id == activeId);
            if (service) {
                this.addNewServiceRow(service, type, item);
                // Row is already added with quantity 1, so we return early
                this.calculateTotal();
                this.cdr.detectChanges();
                return;
            }
        }

        if (rowIndex > -1) {
            const row = this.items.at(rowIndex);
            const currentQty = Number(row.get('quantity')?.value) || 0;

            if (type === 'order_per_qty') {
                // For Qty, we just increment the main quantity of the row
                row.patchValue({ quantity: currentQty + 1 });

                // Keep item_details in sync for the first item
                const details = [...(row.get('item_details')?.value || [])];
                if (details.length > 0) {
                    details[0].quantity = currentQty + 1;
                    (row.get('item_details') as any)?.setValue(details, { emitEvent: false });
                }
            } else {
                // For KG, we keep the grouping logic
                const details = [...(row.get('item_details')?.value || [])];
                const existingItem = details.find((i: any) => i.id === item.id);

                if (existingItem) {
                    existingItem.quantity++;
                } else {
                    details.push({
                        id: item.id,
                        name: item.name,
                        category_name: item.category_name,
                        price: this.getItemPrice(item, activeId),
                        quantity: 1
                    });
                }
                row.patchValue({ item_details: details });
            }

            this.calculateSubtotal(rowIndex);
        }
        this.cdr.detectChanges();
    }

    onServiceChange(index: number, serviceId: any) {
        const service = this.services.find(s => s.id === serviceId || s.id == serviceId);
        if (service) {
            const row = this.items.at(index);

            // Sync unit-based type
            const newType = service.unit === 'kg' ? 'order_per_kg' : 'order_per_qty';
            row.patchValue({ item_type: newType });

            // Update prices for all items in this row based on the new service
            let details = [...(row.get('item_details')?.value || [])];
            details = details.map((d: any) => {
                const fullItem = this.allAvailableItems.find(i => i.id == d.id);
                return {
                    ...d,
                    price: this.getItemPrice(fullItem, serviceId)
                };
            });
            row.patchValue({ item_details: details });

            if (newType === 'order_per_qty') {
                const newPrice = details.reduce((sum: number, i: any) => sum + ((i.price || 0) * i.quantity), 0);
                row.patchValue({ price: newPrice });
            } else {
                row.patchValue({ price: service.price || 0 });
            }

            this.calculateSubtotal(index);
            this.cdr.detectChanges();
        }
    }

    calculateSubtotal(index: number) {
        const row = this.items.at(index);
        if (!row) return; // Added null check for row

        const price = Number(row.get('price')?.value);
        const quantity = Number(row.get('quantity')?.value);
        const subtotal = (isNaN(price) ? 0 : price) * (isNaN(quantity) ? 0 : quantity);
        row.patchValue({ subtotal }, { emitEvent: false });

        // Sync item_details for printing consistency (for Qty orders)
        if (row.get('item_type')?.value === 'order_per_qty') {
            const details = [...(row.get('item_details')?.value || [])];
            if (details.length > 0) {
                details[0].quantity = quantity;
                details[0].price = price;
                (row.get('item_details') as any)?.setValue(details, { emitEvent: false });
            }
        }

        this.calculateTotal();
        this.cdr.detectChanges();
    }

    calculateTotal() {
        this.subtotal = this.items.controls.reduce((sum, item) => {
            const val = Number(item.get('subtotal')?.value);
            return sum + (isNaN(val) ? 0 : val);
        }, 0);
        const discountVal = Number(this.orderForm.get('discount')?.value);
        const discount = isNaN(discountVal) ? 0 : discountVal;

        const total = this.subtotal - discount;
        this.orderForm.patchValue({ total_price: isNaN(total) ? 0 : Math.max(0, total) });
        this.cdr.detectChanges();
    }

    saveOrder() {
        if (this.orderForm.invalid || this.isSaving) {
            this.orderForm.markAllAsTouched();
            console.log('Form is invalid:', this.orderForm.value);
            // Log specific errors
            Object.keys(this.orderForm.controls).forEach(key => {
                const controlErrors = this.orderForm.get(key)?.errors;
                if (controlErrors != null) {
                    console.log('Key:', key, 'Errors:', controlErrors);
                }
            });

            // Also check items
            this.items.controls.forEach((group, index) => {
                const groupErrors: any = {};
                Object.keys((group as FormGroup).controls).forEach(key => {
                    const errors = group.get(key)?.errors;
                    if (errors) groupErrors[key] = errors;
                });
                if (Object.keys(groupErrors).length > 0) {
                    console.log('Item Index:', index, 'Errors:', groupErrors);
                }
            });

            console.log('Form is invalid. Please check the logs above for details.');
            return;
        }

        if (this.isSaving) return;

        this.isSaving = true;
        this.cdr.markForCheck();

        const formData = { ...this.orderForm.value };
        if (this.isEditing && this.editingId) {
            formData.id = this.editingId;
        }

        this.laundryService.saveOrder(formData).subscribe({
            next: (res) => {
                if (res.status === 'success') {
                    // Trigger WhatsApp Notification
                    // const savedOrder = { ...formData, ...res.data };
                    // const customer = this.customers.find(c => c.id == formData.customer_id);

                    // if (!this.isEditing && customer && (customer.phone || customer.mobile)) {
                    //     const phone = customer.phone || customer.mobile;
                    //     const message = this.notificationService.getOrderPlacedMessage(savedOrder, customer, this.companyName);
                    //     const whatsappLink = this.notificationService.getWhatsAppLink(phone, message);
                    //     window.open(whatsappLink, '_blank');
                    // }

                    this.router.navigate(['/orders']);
                }
            },
            error: () => {
                this.isSaving = false;
                this.cdr.markForCheck();
            },
            complete: () => {
                this.isSaving = false;
                this.cdr.markForCheck();
            }
        });
    }

    // Modal Logic
    openCustomerModal() {
        this.showCustomerModal = true;
        this.cdr.markForCheck();
    }

    closeCustomerModal() {
        this.showCustomerModal = false;
        this.cdr.markForCheck();
    }

    onCustomerSaved(res: any) {
        this.laundryService.getCustomers().subscribe(cRes => {
            if (cRes.status === 'success') {
                this.customers = cRes.data;
                this.orderForm.patchValue({ customer_id: res.data.id });
                this.closeCustomerModal();
                this.cdr.detectChanges();
            }
        });
    }

    // Category Toggles & Sections
    qtySection: 'Men' | 'Women' | 'Kids' | 'Household' | 'Institutional' | 'Others' = 'Men';
    kgSection: 'Men' | 'Women' | 'Kids' | 'Household' | 'Institutional' | 'Others' = 'Men';
    expandedCategories: { [key: number]: boolean } = {};

    setQtySection(section: any) {
        this.qtySection = section;
        this.cdr.markForCheck();
    }

    setActiveToggle(toggle: 'Qty' | 'Kgs') {
        this.activeToggle = toggle;
        this.cdr.markForCheck();
    }

    setKgSection(section: any) {
        this.kgSection = section;
        this.cdr.markForCheck();
    }

    toggleCategory(categoryId: number) {
        this.expandedCategories[categoryId] = !this.expandedCategories[categoryId];
        this.cdr.markForCheck();
    }

    toggleAllCategories(expand: boolean) {
        this.categories.forEach(c => {
            this.expandedCategories[c.id] = expand;
        });
        this.cdr.markForCheck();
    }

    isCategoryExpanded(categoryId: number): boolean {
        // Individual categories can be toggled; default state is expanded if not in the map
        return this.expandedCategories[categoryId] !== false;
    }

    getPageCategoriesByType(typeSlug: string) {
        const typeId = this.itemTypes.find(t => t.slug === typeSlug)?.id;
        const section = this.qtySection.toLowerCase();

        return this.categories.filter(c => {
            const isCorrectType = (c.item_type_id == typeId || !c.item_type_id || c.item_type_id == 0);
            if (!isCorrectType) return false;

            const catName = (c.name || '').toLowerCase();
            return catName.startsWith(section + ' - ') || catName === section;
        });
    }

    // New helper to get items for KG side (which allows selecting any item contextually)
    getQtyCategoriesForKg() {
        const qtyTypeId = this.itemTypes.find(t => t.slug === 'order_per_qty')?.id;
        const section = this.kgSection.toLowerCase();

        return this.categories.filter(c => {
            const isCorrectType = (c.item_type_id == qtyTypeId || !c.item_type_id || c.item_type_id == 0);
            if (!isCorrectType) return false;

            const catName = (c.name || '').toLowerCase();
            return catName.startsWith(section + ' - ') || catName === section;
        });
    }

    getPageItemsByCategoryId(categoryId: number | null) {
        if (!categoryId) return [];
        return this.allAvailableItems.filter(i => i.category_id == categoryId && i.status == 1);
    }

    getServicesByUnit(unit: string) {
        return this.services.filter(s => s.unit === unit);
    }

    addServiceFromGrid(service: any) {
        if (service.unit === 'kg') {
            this.activeServiceIdKg = service.id;
        } else {
            this.activeServiceIdQty = service.id;
        }
        this.cdr.markForCheck();
    }

    private addNewServiceRow(service: any, type: string, item: any = null) {
        const isQty = type === 'order_per_qty';
        const itemForm = this.fb.group({
            item_type: [type, Validators.required],
            service_id: [service.id, Validators.required],
            item_id: [isQty ? item?.id : null],
            item_details: [[]],
            quantity: [1, [Validators.required, Validators.min(0.01)]],
            price: [isQty ? this.getItemPrice(item, service.id) : (service.price || 0)],
            subtotal: [0]
        });

        if (item) {
            const details = [{
                id: item.id,
                name: item.name,
                category_name: item.category_name,
                price: this.getItemPrice(item, service.id),
                quantity: 1
            }];
            (itemForm.get('item_details') as any)?.setValue(details, { emitEvent: false });
        }

        this.items.push(itemForm);
        const index = this.items.length - 1;
        this.calculateSubtotal(index);
    }

    isServiceAdded(serviceId: number): boolean {
        return this.items.controls.some(ctrl => ctrl.get('service_id')?.value == serviceId);
    }

    getCategoryNameById(categoryId: number | null) {
        if (!categoryId) return '';
        return this.categories.find(c => c.id === categoryId)?.name || '';
    }

    getItemNameById(itemId: number | null) {
        if (!itemId) return '';
        return this.allAvailableItems.find(i => i.id === itemId)?.name || '';
    }

    getServiceNameById(serviceId: number | null) {
        if (!serviceId) return '';
        return this.services.find(s => s.id === serviceId)?.name || '';
    }

    getItemSelectedQty(itemId: number, type: string): number {
        const activeId = type === 'order_per_qty' ? this.activeServiceIdQty : this.activeServiceIdKg;
        if (!activeId) return 0;

        if (type === 'order_per_qty') {
            // For Qty, each item has its own row (flattened)
            const row = this.items.controls.find(ctrl =>
                ctrl.get('item_type')?.value === type &&
                ctrl.get('service_id')?.value == activeId &&
                ctrl.get('item_id')?.value == itemId
            );
            return row ? (Number(row.get('quantity')?.value) || 0) : 0;
        } else {
            // For KG, items are grouped inside item_details
            const row = this.items.controls.find(ctrl =>
                ctrl.get('item_type')?.value === type &&
                ctrl.get('service_id')?.value == activeId
            );
            if (!row) return 0;
            const details = row.get('item_details')?.value || [];
            const item = details.find((i: any) => i.id === itemId);
            return item ? item.quantity : 0;
        }
    }

    getItemsByType(slug: string) { return this.allAvailableItems.filter(i => i.item_type === slug && i.status == 1); }
    getCategoriesByType(typeId: number) { return this.categories.filter(c => c.item_type_id == typeId && c.status == 1); }
    getItemsByCategory(categoryId: number) { return this.allAvailableItems.filter(i => i.category_id == categoryId && i.status == 1); }

    isTypeActive(slug: string): boolean {
        return this.itemTypes.some(t => t.slug === slug);
    }
}
