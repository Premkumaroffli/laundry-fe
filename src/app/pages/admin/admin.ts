import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { SelectInput } from '@fabsolution-fe/app/@egret/custom/select-input/select-input';

@Component({
    selector: 'app-admin',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, SelectInput],
    templateUrl: './admin.html',
    styleUrl: './admin.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminPage implements OnInit {
    private adminService = inject(AdminService);
    private cdr = inject(ChangeDetectorRef);

    users: any[] = [];
    menuStructure: any[] = [];
    selectedUser: any = null;
    userRights: any = null;
    activeTab: 'rights' | 'management' = 'rights';

    iconList: any[] = [
        { name: 'Dashboard', icon: 'bx-grid-alt' },
        { name: 'Pie Chart', icon: 'bx-pie-chart-alt-2' },
        { name: 'Receipt', icon: 'bx-receipt' },
        { name: 'Closet', icon: 'bx-closet' },
        { name: 'Group', icon: 'bx-group' },
        { name: 'Line Chart', icon: 'bx-line-chart' },
        { name: 'File', icon: 'bx-file' },
        { name: 'Water', icon: 'bx-water' },
        { name: 'Shield', icon: 'bx-shield-quarter' },
        { name: 'Cog', icon: 'bx-cog' },
        { name: 'User', icon: 'bx-user' },
        { name: 'Package', icon: 'bx-package' },
        { name: 'Cart', icon: 'bx-cart' },
        { name: 'Money', icon: 'bx-money' },
        { name: 'Credit Card', icon: 'bx-credit-card' },
        { name: 'Building', icon: 'bx-building' },
        { name: 'Store', icon: 'bx-store' },
        { name: 'Map', icon: 'bx-map' },
        { name: 'History', icon: 'bx-history' },
        { name: 'Search', icon: 'bx-search' },
        { name: 'Bell', icon: 'bx-bell' },
        { name: 'Chat', icon: 'bx-chat' },
        { name: 'Image', icon: 'bx-image' },
        { name: 'Link', icon: 'bx-link' },
        { name: 'Check', icon: 'bx-check' },
        { name: 'Plus', icon: 'bx-plus' },
        { name: 'X', icon: 'bx-x' },
        { name: 'Trash', icon: 'bx-trash' },
        { name: 'Edit', icon: 'bx-edit' },
        { name: 'Circle', icon: 'bx-circle' },
        { name: 'Home', icon: 'bx-home' },
        { name: 'Folder', icon: 'bx-folder' },
        { name: 'Briefcase', icon: 'bx-briefcase' },
        { name: 'Calendar', icon: 'bx-calendar' },
        { name: 'Envelope', icon: 'bx-envelope' },
        { name: 'Phone', icon: 'bx-phone' },
        { name: 'Mobile', icon: 'bx-mobile' },
        { name: 'Laptop', icon: 'bx-laptop' },
        { name: 'Hard Drive', icon: 'bx-hdd' },
        { name: 'Cube', icon: 'bx-cube' },
        { name: 'Car', icon: 'bx-car' },
        { name: 'Bus', icon: 'bx-bus' },
        { name: 'Walk', icon: 'bx-walk' },
        { name: 'Run', icon: 'bx-run' },
        { name: 'Wrench', icon: 'bx-wrench' },
        { name: 'Lock', icon: 'bx-lock' },
        { name: 'Key', icon: 'bx-key' },
        { name: 'Bulb', icon: 'bx-bulb' },
        { name: 'Gift', icon: 'bx-gift' },
        { name: 'Trophy', icon: 'bx-trophy' },
        { name: 'Diamond', icon: 'bx-diamond' },
        { name: 'Wallet', icon: 'bx-wallet' },
        { name: 'Purchase Tag', icon: 'bx-purchase-tag' },
        { name: 'Cloud', icon: 'bx-cloud' },
        { name: 'Sun', icon: 'bx-sun' },
        { name: 'Moon', icon: 'bx-moon' },
        { name: 'Coffee', icon: 'bx-coffee' },
        { name: 'Health', icon: 'bx-health' },
        { name: 'Star', icon: 'bx-star' },
        { name: 'Heart', icon: 'bx-heart' },
        { name: 'Bomb', icon: 'bx-bomb' },
        { name: 'Rocket', icon: 'bx-rocket' },
        { name: 'Flag', icon: 'bx-flag' }
    ];

    loading = false;
    saving = false;

    // State for Management Drawer
    isDrawerOpen = false;
    drawerType: 'module' | 'header' | 'item' = 'module';
    formData: any = {};

    ngOnInit() {
        this.loadUsers();
        this.loadMenuStructure();
    }

    loadUsers() {
        this.adminService.getUsers().subscribe(users => {
            this.users = users;
            if (this.users.length > 0 && !this.selectedUser) {
                this.selectUser(this.users[0]);
            }
            this.cdr.markForCheck();
        });
    }

    loadMenuStructure() {
        this.adminService.getMenuStructure().subscribe(structure => {
            this.menuStructure = structure;
            this.cdr.markForCheck();
        });
    }

    selectUser(user: any) {
        this.selectedUser = user;
        this.loading = true;
        this.cdr.markForCheck();
        this.adminService.getUserRights(user.id).subscribe(rights => {
            this.userRights = rights || {
                user_id: user.id,
                modellist_ids: [],
                modelheader_ids: [],
                modelset_ids: [],
                modelinner_ids: [],
                is_admin: 0
            };

            // Ensure arrays if they come as strings
            if (typeof this.userRights.modellist_ids === 'string') {
                this.userRights.modellist_ids = this.userRights.modellist_ids ? this.userRights.modellist_ids.split(',').map(Number) : [];
            }
            if (typeof this.userRights.modelheader_ids === 'string') {
                this.userRights.modelheader_ids = this.userRights.modelheader_ids ? this.userRights.modelheader_ids.split(',').map(Number) : [];
            }
            if (typeof this.userRights.modelset_ids === 'string') {
                this.userRights.modelset_ids = this.userRights.modelset_ids ? this.userRights.modelset_ids.split(',').map(Number) : [];
            }
            if (typeof this.userRights.modelinner_ids === 'string') {
                this.userRights.modelinner_ids = this.userRights.modelinner_ids ? this.userRights.modelinner_ids.split(',').map(Number) : [];
            }

            this.loading = false;
            this.cdr.markForCheck();
        });
    }

    toggleRight(type: string, id: any, headerId?: any, moduleId?: any) {
        const numericId = Number(id);
        const list = this.userRights[type + '_ids'];
        const index = list.indexOf(numericId);

        if (index > -1) {
            list.splice(index, 1);
        } else {
            list.push(numericId);
            // Auto-add parents if they are missing
            if (moduleId && !this.userRights.modellist_ids.includes(Number(moduleId))) {
                this.userRights.modellist_ids.push(Number(moduleId));
            }
            if (headerId && !this.userRights.modelheader_ids.includes(Number(headerId))) {
                this.userRights.modelheader_ids.push(Number(headerId));
            }
        }
        this.cdr.markForCheck();
    }

    hasRight(type: string, id: any): boolean {
        if (!this.userRights || !this.userRights[type + '_ids']) return false;
        return this.userRights[type + '_ids'].includes(Number(id));
    }

    // Bulk selection methods
    isModuleSelected(module: any): boolean {
        if (!this.userRights) return false;
        const allItems = module.headers.flatMap((h: any) => h.items.map((i: any) => Number(i.id)));
        return allItems.every((id: number) => this.userRights.modelset_ids.includes(id));
    }

    toggleModuleRights(module: any) {
        const allItems = module.headers.flatMap((h: any) => h.items.map((i: any) => Number(i.id)));
        const allHeaders = module.headers.map((h: any) => Number(h.id));
        const moduleId = Number(module.id);

        const isCurrentlySelected = this.isModuleSelected(module);

        if (isCurrentlySelected) {
            // Remove all
            this.userRights.modellist_ids = this.userRights.modellist_ids.filter((id: number) => id !== moduleId);
            this.userRights.modelheader_ids = this.userRights.modelheader_ids.filter((id: number) => !allHeaders.includes(id));
            this.userRights.modelset_ids = this.userRights.modelset_ids.filter((id: number) => !allItems.includes(id));
        } else {
            // Add all
            if (!this.userRights.modellist_ids.includes(moduleId)) this.userRights.modellist_ids.push(moduleId);
            allHeaders.forEach((id: number) => {
                if (!this.userRights.modelheader_ids.includes(id)) this.userRights.modelheader_ids.push(id);
            });
            allItems.forEach((id: number) => {
                if (!this.userRights.modelset_ids.includes(id)) this.userRights.modelset_ids.push(id);
            });
        }
        this.cdr.markForCheck();
    }

    isHeaderSelected(header: any): boolean {
        if (!this.userRights) return false;
        const allItems = header.items.map((i: any) => Number(i.id));
        return allItems.every((id: number) => this.userRights.modelset_ids.includes(id));
    }

    toggleHeaderRights(header: any, moduleId?: any) {
        const allItems = header.items.map((i: any) => Number(i.id));
        const headerId = Number(header.id);

        const isCurrentlySelected = this.isHeaderSelected(header);

        if (isCurrentlySelected) {
            // Remove header and items
            this.userRights.modelheader_ids = this.userRights.modelheader_ids.filter((id: number) => id !== headerId);
            this.userRights.modelset_ids = this.userRights.modelset_ids.filter((id: number) => !allItems.includes(id));
        } else {
            // Add header and all items
            if (!this.userRights.modelheader_ids.includes(headerId)) this.userRights.modelheader_ids.push(headerId);
            if (moduleId && !this.userRights.modellist_ids.includes(Number(moduleId))) {
                this.userRights.modellist_ids.push(Number(moduleId));
            }

            allItems.forEach((id: number) => {
                if (!this.userRights.modelset_ids.includes(id)) this.userRights.modelset_ids.push(id);
            });
        }
        this.cdr.markForCheck();
    }

    saveRights() {
        if (this.saving) return;

        this.saving = true;
        this.cdr.markForCheck();
        this.adminService.saveUserRights(this.userRights).subscribe({
            next: () => {
                this.saving = false;
                this.cdr.markForCheck();
                alert('Rights saved successfully');
            },
            error: () => {
                this.saving = false;
                this.cdr.markForCheck();
                alert('Error saving rights');
            }
        });
    }

    // Management Methods
    openModuleDrawer(module?: any) {
        this.drawerType = 'module';
        this.formData = module ? { ...module } : { name: '', description: '' };
        this.isDrawerOpen = true;
        this.cdr.markForCheck();
    }

    openHeaderDrawer(moduleId: number, header?: any) {
        this.drawerType = 'header';
        this.formData = header ? { ...header } : { modellist_id: moduleId, name: '', status: 1 };
        this.isDrawerOpen = true;
        this.cdr.markForCheck();
    }

    openItemDrawer(moduleId: number, headerId: number, item?: any) {
        this.drawerType = 'item';
        this.formData = item ? { ...item } : {
            modellist_id: moduleId,
            modelheader_id: headerId,
            title: '',
            model_url: '',
            model_id: '',
            model_icon: 'bx-circle',
            model_type: 'link'
        };
        this.isDrawerOpen = true;
        this.cdr.markForCheck();
    }

    closeDrawer() {
        this.isDrawerOpen = false;
        this.formData = {};
        this.cdr.markForCheck();
    }

    submitForm() {
        if (this.saving) return;

        this.saving = true;
        this.cdr.markForCheck();
        let obs$;

        switch (this.drawerType) {
            case 'module': obs$ = this.adminService.saveModule(this.formData); break;
            case 'header': obs$ = this.adminService.saveHeader(this.formData); break;
            case 'item': obs$ = this.adminService.saveMenuItem(this.formData); break;
        }

        obs$?.subscribe({
            next: () => {
                this.saving = false;
                this.loadMenuStructure();
                this.closeDrawer();
                this.cdr.markForCheck();
            },
            error: () => {
                this.saving = false;
                this.cdr.markForCheck();
                alert('Error saving data');
            }
        });
    }

    deleteItem(table: string, id: number) {
        if (confirm(`Are you sure you want to delete this ${table}?`)) {
            let actualTable = table;
            if (table === 'module') actualTable = 'modellist';
            if (table === 'header') actualTable = 'modelheader';
            if (table === 'item') actualTable = 'modelset';

            this.adminService.deleteItem(actualTable, id).subscribe(() => {
                this.loadMenuStructure();
                this.cdr.markForCheck();
            });
        }
    }

    setActiveTab(tab: 'rights' | 'management') {
        this.activeTab = tab;
        this.cdr.markForCheck();
    }
}
