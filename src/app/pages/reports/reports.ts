
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttphandlerService } from '@fabsolution-fe/app/core/services/httphandler.service';
import { Chart, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';

Chart.register(...registerables);

@Component({
    selector: 'app-reports-page',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './reports.html',
    styleUrls: ['./reports.css']
})
export class ReportsPage implements OnInit {
    summary: any = {
        total_orders: 0,
        total_revenue: 0,
        total_paid: 0,
        total_unpaid: 0,
        payment_collection_rate: 0
    };
    servicePerformance: any[] = [];
    topCustomers: any[] = [];
    trends: any[] = [];

    filters = {
        start_date: '',
        end_date: '',
        period: 'month'
    };

    isLoading = false;
    revenueChart: any;
    serviceChart: any;

    constructor(private http: HttphandlerService, private cdr: ChangeDetectorRef) {
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);

        this.filters.end_date = today.toISOString().split('T')[0];
        this.filters.start_date = thirtyDaysAgo.toISOString().split('T')[0];
    }

    ngOnInit() {
        this.loadAnalytics();
    }

    setPeriod(period: string) {
        this.filters.period = period;
        const today = new Date();
        let start = new Date();

        if (period === 'today') {
            start = today;
        } else if (period === 'week') {
            start.setDate(today.getDate() - 7);
        } else if (period === 'month') {
            start.setDate(today.getDate() - 30);
        } else if (period === 'year') {
            start.setFullYear(today.getFullYear() - 1);
        }

        this.filters.start_date = start.toISOString().split('T')[0];
        this.filters.end_date = today.toISOString().split('T')[0];
        this.loadAnalytics();
    }

    loadAnalytics() {
        this.isLoading = true;
        this.cdr.markForCheck();

        const params = `?start_date=${this.filters.start_date}&end_date=${this.filters.end_date}`;
        this.http.GET(`reports/analytics${params}`).subscribe(
            (res: any) => {
                if (res.status === 'success') {
                    this.summary = res.data.summary;
                    this.servicePerformance = res.data.service_performance;
                    this.topCustomers = res.data.top_customers;
                    this.trends = res.data.trends;

                    this.updateCharts();
                }
                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error => {
                console.error('Error loading analytics:', error);
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        );
    }

    updateCharts() {
        if (this.revenueChart) this.revenueChart.destroy();
        if (this.serviceChart) this.serviceChart.destroy();

        this.createRevenueChart();
        this.createServiceChart();
    }

    createRevenueChart() {
        const ctx = document.getElementById('revenueChart') as HTMLCanvasElement;
        if (!ctx) return;

        this.revenueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.trends.map(t => t.date),
                datasets: [{
                    label: 'Revenue',
                    data: this.trends.map(t => t.revenue),
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, grid: { color: '#f8fafc' } },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    createServiceChart() {
        const ctx = document.getElementById('serviceChart') as HTMLCanvasElement;
        if (!ctx) return;

        this.serviceChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: this.servicePerformance.map(s => s.name),
                datasets: [{
                    data: this.servicePerformance.map(s => s.revenue),
                    backgroundColor: [
                        '#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 10, weight: 'bold' } } }
                },
                cutout: '70%'
            }
        });
    }
}

