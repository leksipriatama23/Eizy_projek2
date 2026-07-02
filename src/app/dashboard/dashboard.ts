import { AfterViewInit, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

declare const $: any;
declare const Chart: any;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [Header, Sidebar, Footer, RouterModule, CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements AfterViewInit {

  // Data Mahasiswa (Gender) - Untuk stat box
  totalLaki = 250;
  totalPerempuan = 129;
  totalSemua = 379;

  // Data Jurusan/Prodi - Untuk donut chart
  dataJurusan: any = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: []
    }]
  };
  totalJurusan = 0;

  // Simpan objek grafik
  private jurusanDonutChart: any = null;
  private areaChart: any = null;

  constructor(private http: HttpClient) {}

  ngAfterViewInit(): void {
    $('body').removeClass('sidebar-open').addClass('sidebar-closed sidebar-collapsed');
    this.muatDataDanGrafik();
  }

  private muatDataDanGrafik() {
    // Load data gender untuk stat box dan area chart
    this.http.get<any>('https://stmikpontianak.cloud/011100862/laporan_bulanLahirMahasiswa.php')
      .subscribe({
        next: (res) => {
          // Hitung total dari data API
          this.totalLaki = res.datasets[0]?.data.reduce((a: number, b: number) => a + Number(b), 0) || 250;
          this.totalPerempuan = res.datasets[1]?.data.reduce((a: number, b: number) => a + Number(b), 0) || 129;
          this.totalSemua = this.totalLaki + this.totalPerempuan;

          this.buatGrafikArea(res);
        },
        error: () => {
          // Pakai data statis jika API gagal
          this.totalLaki = 250;
          this.totalPerempuan = 129;
          this.totalSemua = 379;
        }
      });

    // Load data Jurusan/Prodi untuk donut chart
    this.http.get<any>('https://stmikpontianak.cloud/011100862/laporan_rekapJurusanProdi.php')
      .subscribe({
        next: (res) => {
          this.dataJurusan = res;
          
          // Hitung total jurusan
          this.totalJurusan = res.labels?.length || 0;
          
          // Buat donut chart untuk jurusan/prodi
          this.loadJurusanDonutChart(res);
        },
        error: (err) => {
          console.error('Error loading jurusan data:', err);
          // Data dummy jika API gagal
          this.dataJurusan = {
            labels: ['Sistem Informasi', 'Teknik Informatika', 'Manajemen Informatika'],
            datasets: [{
              data: [150, 120, 90],
              backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
            }]
          };
          this.totalJurusan = this.dataJurusan.labels.length;
          this.loadJurusanDonutChart(this.dataJurusan);
        }
      });
  }

  private buatGrafikArea(data: any) {
    const ctx = document.getElementById('revenue-chart-canvas') as HTMLCanvasElement;
    if (!ctx) return;

    // Destroy chart lama jika ada
    if (this.areaChart) {
      this.areaChart.destroy();
      this.areaChart = null;
    }

    this.areaChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.labels || [],
        datasets: data.datasets?.map((ds: any) => ({
          ...ds,
          borderColor: ds.label === 'Laki-laki' ? '#007bff' : '#6c757d',
          backgroundColor: ds.label === 'Laki-laki' ? 'rgba(0, 123, 255, 0.2)' : 'rgba(108, 117, 125, 0.2)',
          fill: true,
          tension: 0.3
        })) || []
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  // ============= JURUSAN/PRODI DONUT CHART =============
  private loadJurusanDonutChart(data: any) {
    // Tunggu DOM siap
    setTimeout(() => {
      const canvas = document.getElementById('sales-chart-canvas') as HTMLCanvasElement;
      if (!canvas) {
        console.warn('Canvas donut chart tidak ditemukan');
        return;
      }

      // Destroy chart lama jika ada
      if (this.jurusanDonutChart) {
        this.jurusanDonutChart.destroy();
        this.jurusanDonutChart = null;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        console.warn('Context canvas tidak tersedia');
        return;
      }

      // Siapkan data untuk donut chart
      const labels = data.labels || [];
      const dataset = data.datasets?.[0] || { data: [] };
      const values = dataset.data || [];
      const colors = dataset.backgroundColor || [
        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40',
        '#FF8C00', '#2E8B57', '#8B008B', '#00CED1', '#FF1493', '#00BFFF'
      ];

      // Hitung total untuk persentase
      const total = values.reduce((a: number, b: number) => a + Number(b), 0);

      this.jurusanDonutChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [{
            data: values,
            backgroundColor: colors.slice(0, labels.length),
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          cutout: '60%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { 
                font: { size: 11 },
                padding: 10
              }
            },
            title: {
              display: true,
              text: 'Distribusi Mahasiswa Berdasarkan Jurusan/Prodi',
              font: { size: 16, weight: 'bold' }
            },
            tooltip: {
              callbacks: {
                label: function(info: any) {
                  const persen = ((info.raw / total) * 100).toFixed(1);
                  return `${info.label}: ${info.raw} mahasiswa (${persen}%)`;
                }
              }
            }
          }
        }
      });
      
      console.log('Jurusan donut chart berhasil dibuat');
    }, 300);
  }
}