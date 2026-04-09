import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { LaundryService } from '../../services/laundry.service';
import { TextInput } from '@fabsolution-fe/app/@egret/custom/text-input/text-input';
import { NumberInput } from '@fabsolution-fe/app/@egret/custom/number-input/number-input';
import { SelectInput } from '@fabsolution-fe/app/@egret/custom/select-input/select-input';

@Component({
    selector: 'app-items',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, TextInput, NumberInput, SelectInput],
    templateUrl: './items.html',
    styleUrl: './items.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ItemsPage implements OnInit {
    items: any[] = [];
    itemForm: FormGroup;
    isEditing = false;
    showModal = false;
    showTypeModal = false;
    isSaving = false;
    typeForm: FormGroup;

    itemTypes: any[] = [];
    categories: any[] = [];
    services: any[] = [];
    selectedType: string = 'all';
    selectedSection: string = 'Men';
    sections = ['Men', 'Women', 'Kids', 'Household', 'Institutional', 'Others'];
    selectedServiceId: any = 'default';
    searchTerm: string = '';

    get serviceRates() {
        return this.itemForm.get('service_rates') as FormArray;
    }

    get filteredItems() {
        let filtered = this.items;

        if (this.searchTerm) {
            const search = this.searchTerm.toLowerCase();
            filtered = filtered.filter(item =>
                item.name.toLowerCase().includes(search) ||
                item.category?.toLowerCase().includes(search)
            );
        }

        if (this.selectedType !== 'all') {
            filtered = filtered.filter(item => item.item_type === this.selectedType);
        }

        if (this.selectedSection) {
            filtered = filtered.filter(item => item.category?.startsWith(this.selectedSection + ' - '));
        }

        return filtered;
    }

    get filteredServices() {
        const type = this.selectedType === 'all' ? 'order_per_qty' : this.selectedType;
        const unit = type === 'order_per_qty' ? 'qty' : 'kg';
        return this.services.filter(s => s.unit === unit);
    }

    getItemDisplayPrice(item: any): number {
        if (this.selectedServiceId === 'default') return item.price || 0;
        const rate = item.service_rates?.find((r: any) => r.service_id == this.selectedServiceId);
        return rate ? rate.price : 0;
    }

    constructor(private laundryService: LaundryService, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
        this.itemForm = this.fb.group({
            id: [null],
            name: ['', Validators.required],
            category_id: [null, Validators.required],
            item_type: ['order_per_qty', Validators.required],
            price: [0],
            status: [1],
            service_rates: this.fb.array([])
        });

        this.typeForm = this.fb.group({
            id: [null],
            name: ['', Validators.required],
            slug: ['', Validators.required],
            status: [1]
        });

        // Dynamic service rates based on item type
        this.itemForm.get('item_type')?.valueChanges.subscribe(type => {
            if (this.showModal) {
                this.updateServiceRatesForType(type);
            }
        });
    }

    updateServiceRatesForType(type: string, existingRates: any[] = []) {
        const unit = type === 'order_per_qty' ? 'qty' : 'kg';
        const filteredServices = this.services.filter(s => s.unit === unit);

        this.serviceRates.clear();
        filteredServices.forEach(service => {
            const existingRate = existingRates.find((r: any) => r.service_id == service.id);
            this.serviceRates.push(this.fb.group({
                service_id: [service.id],
                service_name: [service.name],
                price: [existingRate ? existingRate.price : 0]
            }));
        });
        this.cdr.markForCheck();
    }

    ngOnInit(): void {
        this.loadItems();
        this.loadItemTypes();
        this.loadItemCategories();
        this.loadServices();
    }

    loadServices() {
        this.laundryService.getServices().subscribe(res => {
            if (res.status === 'success') {
                this.services = res.data;
                this.cdr.markForCheck();
            }
        });
    }

    loadItemTypes() {
        this.laundryService.getItemTypes().subscribe(res => {
            if (res.status === 'success') {
                this.itemTypes = res.data;
                // Ensure selectedType is valid or reset to all
                if (this.selectedType !== 'all' && !this.itemTypes.find(t => t.slug === this.selectedType)) {
                    this.selectedType = 'all';
                }
                this.cdr.markForCheck();
            }
        });
    }

    loadItemCategories() {
        this.laundryService.getItemCategories().subscribe(res => {
            if (res.status === 'success') {
                this.categories = res.data;
                this.cdr.markForCheck();
            }
        });
    }

    loadItems() {
        this.laundryService.getItems().subscribe(res => {
            if (res.status === 'success') {
                this.items = res.data;
                this.cdr.markForCheck();
            }
        });
    }

    openModal(item: any = null) {
        this.isEditing = !!item;
        if (item) {
            this.itemForm.patchValue({
                ...item,
                status: item.status == 1
            });
            this.updateServiceRatesForType(item.item_type, item.service_rates || []);
        } else {
            this.itemForm.reset({
                item_type: 'order_per_qty',
                price: 0,
                status: 1,
                category_id: this.categories.length > 0 ? this.categories[0].id : null
            });
            this.updateServiceRatesForType('order_per_qty');
        }
        this.showModal = true;
        this.cdr.markForCheck();
    }

    closeModal() {
        this.showModal = false;
        this.isSaving = false;
        this.cdr.markForCheck();
    }

    saveItem() {
        if (this.itemForm.invalid || this.isSaving) return;

        this.isSaving = true;
        const data = {
            ...this.itemForm.value,
            status: this.itemForm.value.status ? 1 : 0
        };
        this.laundryService.saveItem(data).subscribe({
            next: (res) => {
                if (res.status === 'success') {
                    this.loadItems();
                    this.closeModal();
                }
            },
            error: () => this.isSaving = false,
            complete: () => this.isSaving = false
        });
    }

    openTypeModal() {
        this.typeForm.reset();
        this.showTypeModal = true;
        this.cdr.markForCheck();
    }

    saveType() {
        if (this.typeForm.invalid || this.isSaving) return;
        this.isSaving = true;
        const data = {
            ...this.typeForm.value,
            status: this.typeForm.value.status ? 1 : 0
        };
        this.laundryService.saveItemType(data).subscribe({
            next: (res) => {
                if (res.status === 'success') {
                    this.loadItemTypes();
                    this.showTypeModal = false;
                }
            },
            error: () => this.isSaving = false,
            complete: () => this.isSaving = false
        });
    }

    updateItemStatus(item: any, status: boolean) {
        const data = { ...item, status: status ? 1 : 0 };
        this.laundryService.saveItem(data).subscribe();
    }

    updateInlinePrice(item: any, newPrice: any) {
        if (newPrice === null || newPrice === undefined) return;

        let data = { ...item };
        const priceValue = Number(newPrice);

        if (this.selectedServiceId === 'default') {
            data.price = priceValue;
        } else {
            // Update specific service rate
            let rates = [...(item.service_rates || [])];
            const index = rates.findIndex((r: any) => r.service_id == this.selectedServiceId);

            if (index > -1) {
                rates[index] = { ...rates[index], price: priceValue };
            } else {
                rates.push({
                    service_id: this.selectedServiceId,
                    price: priceValue
                });
            }
            data.service_rates = rates;
        }

        this.laundryService.saveItem(data).subscribe(res => {
            if (res.status === 'success') {
                // Update local list to prevent flicker/reload
                const idx = this.items.findIndex(i => i.id === item.id);
                if (idx > -1) {
                    this.items[idx] = res.data;
                    this.cdr.markForCheck();
                }
            }
        });
    }

    deleteItem(id: number) {
        if (confirm('Are you sure you want to delete this item?')) {
            this.laundryService.deleteItem(id).subscribe(res => {
                if (res.status === 'success') {
                    this.loadItems();
                }
            });
        }
    }
}
