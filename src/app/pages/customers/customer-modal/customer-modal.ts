import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectorRef, SimpleChanges, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LaundryService } from '../../../services/laundry.service';
import { TextInput } from '@fabsolution-fe/app/@egret/custom/text-input/text-input';
import { TextAreaInput } from '@fabsolution-fe/app/@egret/custom/textarea-input/textarea-input';

@Component({
    selector: 'app-customer-modal',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, TextInput, TextAreaInput],
    templateUrl: './customer-modal.html'
})
export class CustomerModalComponent implements OnInit, OnChanges {
    @Input() isOpen = false;
    @Input() customer: any = null; // For editing
    @Output() close = new EventEmitter<void>();
    @Output() save = new EventEmitter<any>();

    customerForm: FormGroup;
    isSaving = false;

    // Map Logic
    map: any;
    marker: any;
    deliveryDistance: number | null = null;
    shopLocation = { lat: 12.9716, lng: 77.5946 }; // Default

    constructor(
        private fb: FormBuilder,
        private laundryService: LaundryService,
        private cdr: ChangeDetectorRef
    ) {
        this.customerForm = this.fb.group({
            id: [null],
            name: ['', Validators.required],
            phone: ['', Validators.required],
            // email: ['', [Validators.email]],
            source: [null],
            address: [''],
            latitude: [null],
            longitude: [null]
        });
    }

    ngOnInit() {
        this.fetchShopLocation();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['isOpen'] && this.isOpen) {
            this.handleOpen();
        }
        if (changes['customer'] && this.customer) {
            this.customerForm.patchValue(this.customer);
        }
    }

    fetchShopLocation() {
        this.laundryService.getCompanySettings().subscribe(res => {
            if (res && res.data && res.data.latitude && res.data.longitude) {
                this.shopLocation = {
                    lat: parseFloat(res.data.latitude),
                    lng: parseFloat(res.data.longitude)
                };
            }
        });
    }

    handleOpen() {
        if (this.customer) {
            this.customerForm.patchValue(this.customer);
        } else {
            this.customerForm.reset();
            this.deliveryDistance = null;
        }

        // Initialize Map after view init
        setTimeout(() => {
            this.initMap();
        }, 100);
    }

    closeModal() {
        this.isOpen = false;
        this.close.emit();
        if (this.map) {
            this.map.remove();
            this.map = null;
            this.marker = null;
        }
    }

    saveCustomer() {
        if (this.customerForm.invalid || this.isSaving) return;

        this.isSaving = true;
        this.laundryService.saveCustomer(this.customerForm.value).subscribe({
            next: (res) => {
                if (res.status === 'success') {
                    this.save.emit(res);
                    this.closeModal();
                } else {
                    alert('Failed to save customer');
                }
                this.isSaving = false;
            },
            error: () => {
                this.isSaving = false;
                alert('Error occurring while saving customer');
            }
        });
    }

    // Leaflet Map Logic
    initMap() {
        // @ts-ignore
        if (typeof L === 'undefined') return;

        // Clean up existing map instance if any
        if (this.map) {
            this.map.remove();
            this.map = null;
            this.marker = null;
        }

        const defaultLat = this.shopLocation.lat;
        const defaultLng = this.shopLocation.lng;

        // If editing and has location, focus there. Else shop location.
        const startLat = this.customerForm.get('latitude')?.value || defaultLat;
        const startLng = this.customerForm.get('longitude')?.value || defaultLng;

        // @ts-ignore
        const street = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        });

        // @ts-ignore
        const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
        });

        // @ts-ignore
        this.map = L.map('modal-map', {
            center: [parseFloat(startLat), parseFloat(startLng)],
            zoom: 13,
            layers: [street]
        });

        const baseMaps = {
            "Street": street,
            "Satellite": satellite
        };

        // @ts-ignore
        L.control.layers(baseMaps).addTo(this.map);

        // Shop Marker (Fixed reference)
        // @ts-ignore
        const shopIcon = L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        });

        // @ts-ignore
        L.marker([defaultLat, defaultLng], { icon: shopIcon }).addTo(this.map).bindPopup("<b>Shop Location</b>");

        // Customer Marker
        const custLat = this.customerForm.get('latitude')?.value;
        const custLng = this.customerForm.get('longitude')?.value;

        if (custLat && custLng) {
            this.setCustomerLocation(parseFloat(custLat), parseFloat(custLng));
        }

        // Click Event to set Customer Location
        this.map.on('click', (e: any) => {
            const lat = e.latlng.lat;
            const lng = e.latlng.lng;
            this.setCustomerLocation(lat, lng);
        });
    }

    setCustomerLocation(lat: number, lng: number) {
        // Update Form
        this.customerForm.patchValue({ latitude: lat, longitude: lng });

        // Update Marker
        if (this.marker) {
            this.marker.setLatLng([lat, lng]);
        } else {
            // @ts-ignore
            const redIcon = L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            });
            // @ts-ignore
            this.marker = L.marker([lat, lng], { icon: redIcon, draggable: true }).addTo(this.map);

            this.marker.on('dragend', (e: any) => {
                const position = this.marker.getLatLng();
                this.setCustomerLocation(position.lat, position.lng);
            });
        }

        // Ensure marker is draggable if created fresh (Leaflet quirk: sometimes needs re-init options or just set it)
        if (this.marker.dragging) {
            this.marker.dragging.enable();
        }


        // Calculate Distance
        this.calculateDistance(lat, lng);
    }

    calculateDistance(lat: number, lng: number) {
        const R = 6371; // Radius of the earth in km
        const dLat = this.deg2rad(lat - this.shopLocation.lat);
        const dLon = this.deg2rad(lng - this.shopLocation.lng);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(this.shopLocation.lat)) * Math.cos(this.deg2rad(lat)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c; // Distance in km

        this.deliveryDistance = parseFloat(d.toFixed(2));
        this.cdr.detectChanges();
    }

    deg2rad(deg: number) {
        return deg * (Math.PI / 180);
    }

    searchLocation(query: string) {
        if (!query || query.length < 3) return;

        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`;

        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data && data.length > 0) {
                    const result = data[0];
                    const lat = parseFloat(result.lat);
                    const lon = parseFloat(result.lon);

                    if (this.map) {
                        this.map.setView([lat, lon], 13);
                        this.setCustomerLocation(lat, lon);
                    }
                } else {
                    alert('Location not found.');
                }
            })
            .catch(err => {
                console.error('Search error:', err);
            });
    }
}
