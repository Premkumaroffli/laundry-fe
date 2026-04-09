import { Component, OnInit, inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '@fabsolution-fe/app/core/services/auth.service';
import { environment } from '@fabsolution-fe/environments/environment';
import { HttphandlerService } from '../../services/httphandler.service';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Dashboard implements OnInit {
  private authService = inject(AuthService);
  private http = inject(HttphandlerService);
  private cdr = inject(ChangeDetectorRef);
  public router = inject(Router);


  user: any;
  stats: any = null;
  isLoading = true;
  activeTab: string = 'today';

  ngOnInit() {
    this.user = this.authService.getUser();
    this.loadStats();
  }

  loadStats() {
    this.http.GET('reports/dashboard_stats').subscribe({
      next: (res: any) => {
        this.stats = res.data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  downloadCSV(type: string) {
    const url = environment.apiUrl + '/' + (type === 'orders' ? 'orders/export' : 'customers/export');
    window.open(url, '_blank');
  }
}
