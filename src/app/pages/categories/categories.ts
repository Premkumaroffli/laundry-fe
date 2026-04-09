import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LaundryService } from '../../services/laundry.service';
import { TextInput } from '@fabsolution-fe/app/@egret/custom/text-input/text-input';
import { SelectInput } from '@fabsolution-fe/app/@egret/custom/select-input/select-input';

@Component({
    selector: 'app-categories',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, TextInput, SelectInput],
    templateUrl: './categories.html',
    styleUrl: './categories.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CategoriesPage implements OnInit {
    categories: any[] = [];
    itemTypes: any[] = [];
    categoryForm: FormGroup;
    isEditing = false;
    showModal = false;
    isSaving = false;
    searchTerm: string = '';

    constructor(private laundryService: LaundryService, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
        this.categoryForm = this.fb.group({
            id: [null],
            item_type_id: [null, Validators.required],
            name: ['', Validators.required],
            slug: ['', Validators.required],
            status: [1]
        });
    }

    ngOnInit(): void {
        this.loadCategories();
        this.loadItemTypes();
    }

    loadCategories() {
        this.laundryService.getItemCategories().subscribe(res => {
            if (res.status === 'success') {
                this.categories = res.data;
                this.cdr.markForCheck();
            }
        });
    }

    get filteredCategories() {
        if (!this.searchTerm) return this.categories;
        const search = this.searchTerm.toLowerCase();
        return this.categories.filter(c =>
            c.name?.toLowerCase().includes(search) ||
            c.slug?.toLowerCase().includes(search)
        );
    }

    loadItemTypes() {
        this.laundryService.getItemTypes().subscribe(res => {
            if (res.status === 'success') {
                this.itemTypes = res.data;
                this.cdr.markForCheck();
            }
        });
    }

    openModal(category: any = null) {
        this.isEditing = !!category;
        if (category) {
            this.categoryForm.patchValue({
                ...category,
                status: category.status == 1
            });
        } else {
            this.categoryForm.reset({
                item_type_id: this.itemTypes.length > 0 ? this.itemTypes[0].id : null,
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

    saveCategory() {
        if (this.categoryForm.invalid || this.isSaving) return;

        this.isSaving = true;
        const data = {
            ...this.categoryForm.value,
            status: this.categoryForm.value.status ? 1 : 0
        };
        this.laundryService.saveItemCategory(data).subscribe({
            next: (res) => {
                if (res.status === 'success') {
                    this.loadCategories();
                    this.closeModal();
                }
            },
            error: () => this.isSaving = false,
            complete: () => this.isSaving = false
        });
    }

    deleteCategory(id: number) {
        if (confirm('Are you sure you want to delete this category? This might affect items linked to it.')) {
            this.laundryService.deleteItemCategory(id).subscribe(res => {
                if (res.status === 'success') {
                    this.loadCategories();
                }
            });
        }
    }

    getTypeName(typeId: any) {
        const type = this.itemTypes.find(t => t.id == typeId);
        return type ? type.name : 'Unknown';
    }
}
