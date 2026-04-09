import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LaundryService } from '../../services/laundry.service';
import { TextInput } from '@fabsolution-fe/app/@egret/custom/text-input/text-input';

@Component({
    selector: 'app-item-types',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, TextInput],
    templateUrl: './item-types.html',
    styleUrl: './item-types.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ItemTypesPage implements OnInit {
    types: any[] = [];
    typeForm: FormGroup;
    isEditing = false;
    showModal = false;
    isSaving = false;
    searchTerm: string = '';

    constructor(private laundryService: LaundryService, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
        this.typeForm = this.fb.group({
            id: [null],
            name: ['', Validators.required],
            slug: ['', Validators.required],
            status: [1]
        });
    }

    ngOnInit(): void {
        this.loadTypes();
    }

    loadTypes() {
        this.laundryService.getItemTypes().subscribe(res => {
            if (res.status === 'success') {
                this.types = res.data;
                this.cdr.markForCheck();
            }
        });
    }

    get filteredTypes() {
        if (!this.searchTerm) return this.types;
        const search = this.searchTerm.toLowerCase();
        return this.types.filter(t =>
            t.name?.toLowerCase().includes(search) ||
            t.slug?.toLowerCase().includes(search)
        );
    }

    openModal(type: any = null) {
        this.isEditing = !!type;
        if (type) {
            this.typeForm.patchValue({
                ...type,
                status: type.status == 1
            });
        } else {
            this.typeForm.reset({
                status: 1
            });
        }
        this.showModal = true;
        this.cdr.markForCheck();
    }

    closeModal() {
        this.showModal = false;
        this.isSaving = false;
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
                    this.loadTypes();
                    this.closeModal();
                }
            },
            error: () => this.isSaving = false,
            complete: () => this.isSaving = false
        });
    }

    deleteType(id: number) {
        if (confirm('Are you sure you want to delete this item type? This might affect categories and items linked to it.')) {
            this.laundryService.deleteItemType(id).subscribe(res => {
                if (res.status === 'success') {
                    this.loadTypes();
                }
            });
        }
    }
}
