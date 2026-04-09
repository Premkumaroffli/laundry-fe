
import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { LaundryService } from '../../services/laundry.service';
import { TextInput } from '@fabsolution-fe/app/@egret/custom/text-input/text-input';
import { TextAreaInput } from '@fabsolution-fe/app/@egret/custom/textarea-input/textarea-input';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [CommonModule, FormsModule, TextInput, TextAreaInput],
    templateUrl: './settings.html'
})
export class SettingsPage implements OnInit {
    @ViewChild('form') form!: NgForm;

    companySettings: any = {
        name: '',
        phone: '',
        email: '',
        website: '',
        tax_id: '',
        address: '',
        logo_url: '',
        latitude: null,
        longitude: null,
        timezone: 'UTC'
    };

    timezones: string[] = [
        'UTC',
        'Africa/Lagos',
        'Africa/Johannesburg',
        'Africa/Nairobi',
        'Africa/Cairo',
        'Africa/Casablanca',
        'America/New_York',
        'America/Chicago',
        'America/Denver',
        'America/Los_Angeles',
        'Asia/Dubai',
        'Asia/Karachi',
        'Asia/Kolkata',
        'Asia/Dhaka',
        'Asia/Bangkok',
        'Asia/Singapore',
        'Asia/Tokyo',
        'Australia/Sydney',
        'Europe/London',
        'Europe/Paris',
        'Europe/Berlin',
        'Europe/Moscow'
    ];

    isLoading = false;
    isSaving = false;

    constructor(
        private laundryService: LaundryService
    ) { }

    ngOnInit() {
        this.loadSettings();
    }

    loadSettings() {
        this.isLoading = true;
        this.laundryService.getCompanySettings().subscribe({
            next: (res) => {
                if (res && res.data) {
                    this.companySettings = { ...this.companySettings, ...res.data };

                    // Initialize Map
                    const lat = parseFloat(res.data.latitude) || 12.9716; // Default or saved
                    const lng = parseFloat(res.data.longitude) || 77.5946;

                    setTimeout(() => {
                        this.initMap(lat, lng);
                    }, 500);
                }
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Failed to load settings', err);
                this.isLoading = false;
            }
        });
    }

    saveSettings() {
        if (this.form.invalid || this.isSaving) return;

        this.isSaving = true;
        this.laundryService.saveCompanySettings(this.companySettings).subscribe({
            next: (res) => {
                alert('Settings saved successfully!');
                this.isSaving = false;
            },
            error: (err) => {
                alert('Failed to save settings.');
                this.isSaving = false;
            }
        });
    }

    // Map Logic
    map: any;
    marker: any;

    initMap(lat: number, lng: number) {
        // @ts-ignore
        if (typeof L === 'undefined') return;

        if (this.map) {
            this.map.remove();
            this.map = null;
        }

        // @ts-ignore
        const street = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        });

        // @ts-ignore
        const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
        });

        // @ts-ignore
        this.map = L.map('map', {
            center: [lat, lng],
            zoom: 13,
            layers: [street]
        });

        const baseMaps = {
            "Street": street,
            "Satellite": satellite
        };

        // @ts-ignore
        L.control.layers(baseMaps).addTo(this.map);

        this.setMarker(lat, lng);

        this.map.on('click', (e: any) => {
            this.setMarker(e.latlng.lat, e.latlng.lng);
        });
    }

    setMarker(lat: number, lng: number) {
        this.companySettings.latitude = lat;
        this.companySettings.longitude = lng;

        if (this.marker) {
            this.marker.setLatLng([lat, lng]);
        } else {
            // @ts-ignore
            const icon = L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            });
            // @ts-ignore
            this.marker = L.marker([lat, lng], { icon: icon, draggable: true }).addTo(this.map);

            this.marker.on('dragend', (e: any) => {
                const position = this.marker.getLatLng();
                this.setMarker(position.lat, position.lng);
            });
        }
    }

    // Search Logic
    searchLocation(query: string) {
        if (!query || query.length < 3) return;

        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`;
        fetch(url).then(res => res.json()).then(data => {
            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                if (this.map) {
                    this.map.setView([lat, lon], 13);
                    this.setMarker(lat, lon);
                }
            } else {
                alert('Location not found');
            }
        });
    }
}
