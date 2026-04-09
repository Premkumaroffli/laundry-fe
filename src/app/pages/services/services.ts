import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LaundryService } from '../../services/laundry.service';
import { TextInput } from '@fabsolution-fe/app/@egret/custom/text-input/text-input';
import { NumberInput } from '@fabsolution-fe/app/@egret/custom/number-input/number-input';
import { TextAreaInput } from '@fabsolution-fe/app/@egret/custom/textarea-input/textarea-input';
import { SelectInput } from '@fabsolution-fe/app/@egret/custom/select-input/select-input';

@Component({
    selector: 'app-services',
    standalone: true,
    imports: [CommonModule, FormsModule, TextInput, NumberInput, TextAreaInput, SelectInput],
    templateUrl: './services.html',
    styleUrls: ['./services.css']
})
export class ServicesPage implements OnInit {
    services: any[] = [];
    formData: any = {
        id: null,
        name: '',
        description: '',
        price: 0,
        unit: 'kg',
        rate_type: 'servicewise'
    };
    isEditing = false;
    showModal = false;
    isSaving = false;
    currentService: any = null;
    units = [
        { id: 'kg', name: 'Kilogram (kg)' },
        { id: 'pc', name: 'Piece (pc)' }
    ];
    rateTypes = [
        { id: 'servicewise', name: 'Service Wise' },
        { id: 'itemwise', name: 'Item Wise' }
    ];

    constructor(private laundryService: LaundryService, private cdr: ChangeDetectorRef) { }

    ngOnInit(): void {
        this.loadServices();
    }

    loadServices() {
        this.laundryService.getServices().subscribe(res => {
            if (res.status === 'success') {
                this.services = res.data;
                this.cdr.detectChanges();
            }
        });
    }

    openModal(service: any = null) {
        this.isEditing = !!service;
        if (service) {
            this.formData = { ...service };
        } else {
            this.formData = {
                id: null,
                name: '',
                description: '',
                price: 0,
                unit: 'kg',
                rate_type: 'servicewise'
            };
        }
        this.showModal = true;
    }

    closeModal() {
        this.showModal = false;
        this.isSaving = false;
    }

    saveService() {
        if (!this.formData.name || this.formData.price < 0 || this.isSaving) return;

        this.isSaving = true;
        this.laundryService.saveService(this.formData).subscribe({
            next: (res) => {
                if (res.status === 'success') {
                    this.loadServices();
                    this.closeModal();
                }
            },
            error: () => this.isSaving = false,
            complete: () => this.isSaving = false
        });
    }

    deleteService(id: number) {
        if (confirm('Are you sure you want to delete this service?')) {
            this.laundryService.deleteService(id).subscribe(res => {
                if (res.status === 'success') {
                    this.loadServices();
                }
            });
        }
    }
}
