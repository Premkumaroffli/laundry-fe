import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LaundryService } from '../../services/laundry.service';
import { HttpService } from '../../services/http.service';
import { ActivatedRoute } from '@angular/router';
import { HttphandlerService } from '@fabsolution-fe/app/core/services/httphandler.service';
import { CustomerModalComponent } from './customer-modal/customer-modal';


@Component({
    selector: 'app-customers',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, CustomerModalComponent],
    templateUrl: './customers.html',
    styleUrls: ['./customers.css'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomersPage implements OnInit {
    customers: any[] = [];
    isEditing = false;
    showModal = false;
    currentCustomer: any = null;

    constructor(
        private laundryService: LaundryService,
        private cdr: ChangeDetectorRef,
        private http: HttphandlerService,
        private route: ActivatedRoute
    ) { }


    ngOnInit(): void {
        this.loadCustomers();
        this.route.queryParams.subscribe(params => {
            if (params['action'] === 'add') {
                this.openModal();
            }
        });
    }


    loadCustomers() {
        this.laundryService.getCustomers().subscribe((res: any) => {
            if (res.status === 'success') {
                this.customers = res.data;
                this.cdr.markForCheck();
            }
        });
    }

    openModal(customer: any = null) {
        this.currentCustomer = customer;
        this.showModal = true;
        this.cdr.markForCheck();
    }

    closeModal() {
        this.showModal = false;
        this.currentCustomer = null;
        this.cdr.markForCheck();
    }

    onCustomerSaved(res: any) {
        this.loadCustomers();
        this.closeModal(); // Component emits save but might not close itself if we control isOpen? Component closes itself but we need to update our state.
        // Actually component emits save then closes itself internally? 
        // Wait, if I control `isOpen` via input, I need to set it to false when I get close event.
        // But component has `closeModal()` which sets `isOpen=false` locally? No, input binding is one-way from parent unless two-way.
        // I should look at `CustomerModalComponent` implementation.
        // It has `@Input() isOpen`. It does `this.isOpen = false` locally. This might desync.
        // Better: Parent controls open/close. Component emits `close`.
    }



    deleteCustomer(id: number) {
        if (confirm('Are you sure you want to delete this customer?')) {
            this.laundryService.deleteCustomer(id).subscribe(res => {
                if (res.status === 'success') {
                    this.loadCustomers();
                    this.cdr.markForCheck();
                }
            });
        }
    }

}
