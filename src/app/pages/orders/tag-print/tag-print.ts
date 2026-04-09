import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LaundryService } from '../../../services/laundry.service';
import { Router } from '@angular/router';
import QRCode from 'qrcode';

@Component({
    selector: 'app-tag-print',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './tag-print.html',
    styleUrls: ['./tag-print.css']
})
export class TagPrintComponent implements OnInit, AfterViewInit {
    order: any = null;
    isLoading = true;
    tags: any[] = [];
    groupedTags: { serviceName: string, tags: any[], selected: boolean }[] = [];
    isAllSelected = true;
    timezone = 'UTC';

    constructor(
        private route: ActivatedRoute,
        private laundryService: LaundryService,
        public router: Router
    ) { }

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadOrder(id);
        }
    }

    ngAfterViewInit() {
        // Barcodes/QR Codes will be generated after data is loaded and rendered
    }

    loadOrder(id: string) {
        this.laundryService.getOrderDetails(Number(id)).subscribe({
            next: (res) => {
                if (res.status === 'success' && res.data) {
                    this.order = res.data;
                    this.flattenItems();
                    this.isLoading = false;
                    this.timezone = this.laundryService.getCachedTimezone();

                    // Small delay to allow DOM to render before generating QR codes
                    setTimeout(() => {
                        this.generateQRCodes();
                    }, 500);
                }
            },
            error: (err) => {
                console.error(err);
                this.isLoading = false;
            }
        });
    }

    flattenItems() {
        if (!this.order || !this.order.items) return;
        this.tags = [];
        this.order.items.forEach((item: any) => {
            const serviceName = item.service_name;
            const details = item.item_details || [];

            if (details.length > 0) {
                details.forEach((detail: any) => {
                    const count = Math.ceil(Number(detail.quantity) || 0);
                    for (let i = 0; i < count; i++) {
                        this.tags.push({
                            uid: `${item.id}-${detail.id || 'd'}-${i}`,
                            serviceName: serviceName,
                            itemName: detail.name,
                            selected: true,
                            index: i + 1,
                            total: count
                        });
                    }
                });
            } else {
                const count = Math.ceil(Number(item.quantity) || 0);
                for (let i = 0; i < count; i++) {
                    this.tags.push({
                        uid: `${item.id}-${i}`,
                        serviceName: serviceName,
                        itemName: serviceName,
                        selected: true,
                        index: i + 1,
                        total: count
                    });
                }
            }
        });

        // Sort tags servicewise (by serviceName, then by itemName)
        this.tags.sort((a, b) => {
            if (a.serviceName !== b.serviceName) {
                return a.serviceName.localeCompare(b.serviceName);
            }
            return a.itemName.localeCompare(b.itemName);
        });

        this.updateGroupedTags();
    }

    updateGroupedTags() {
        const groups: { [key: string]: any[] } = {};
        this.tags.forEach(tag => {
            if (!groups[tag.serviceName]) {
                groups[tag.serviceName] = [];
            }
            groups[tag.serviceName].push(tag);
        });

        this.groupedTags = Object.keys(groups).map(serviceName => {
            const groupTags = groups[serviceName];
            return {
                serviceName,
                tags: groupTags,
                selected: groupTags.every(t => t.selected)
            };
        });
    }

    toggleGroup(group: any) {
        group.tags.forEach((t: any) => t.selected = group.selected);
        this.isAllSelected = this.tags.every(t => t.selected);
        setTimeout(() => this.generateQRCodes(), 100);
    }

    get selectedCount() {
        return this.tags.filter(t => t.selected).length;
    }

    toggleAll() {
        this.tags.forEach(t => t.selected = this.isAllSelected);
        this.updateGroupedTags();
        setTimeout(() => this.generateQRCodes(), 100);
    }

    updateSelection() {
        this.isAllSelected = this.tags.every(t => t.selected);
        this.updateGroupedTags();
        setTimeout(() => this.generateQRCodes(), 100);
    }

    async generateQRCodes() {
        if (this.tags.length === 0) return;

        for (let i = 0; i < this.tags.length; i++) {
            const tag = this.tags[i];
            if (!tag.selected) continue;

            const canvasId = `qrcode-${i}`;
            const canvas = document.getElementById(canvasId) as HTMLCanvasElement;

            if (canvas) {
                const qrValue = `ORD-${this.order.id}-${tag.uid}`;
                try {
                    await QRCode.toCanvas(canvas, qrValue, {
                        width: 100,
                        margin: 1,
                        errorCorrectionLevel: 'M'
                    });
                } catch (err) {
                    console.error('QR code generation error:', err);
                }
            }
        }
    }

    print() {
        window.print();
    }
}
