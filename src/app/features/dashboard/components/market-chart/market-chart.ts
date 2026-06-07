import { Component, computed, input } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';

@Component({
  selector: 'app-market-chart',
  standalone: true,
  imports: [NgApexchartsModule],
  template: `
    <div class="chart-container">
      <apx-chart
        [series]="series()"
        [chart]="chartOptions"
        [xaxis]="xaxis()"
        [yaxis]="yaxis"
        [colors]="colors"
        [plotOptions]="plotOptions"
        [dataLabels]="dataLabels"
        [grid]="grid"
        [tooltip]="tooltip"
      ></apx-chart>
    </div>
  `,
  styles: [`
    .chart-container {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      padding: 1.5rem;
      border-radius: 18px;
      box-sizing: border-box;
      height: 100%;
      min-height: 250px;
    }
  `]
})
export class MarketChartComponent {
  cryptoData = input.required<any[]>();

  // Configuração estática do gráfico
  chartOptions = {
    type: 'bar' as const,
    height: '100%',
    toolbar: { show: false },
    animations: {
      enabled: true,
      easing: 'easeinout' as const,
      speed: 800
    }
  };

  colors = ['#0066cc']; // Action Blue

  plotOptions = {
    bar: {
      borderRadius: 4,
      columnWidth: '50%',
      distributed: false
    }
  };

  dataLabels = {
    enabled: false
  };

  grid = {
    borderColor: '#f0f0f0',
    strokeDashArray: 4,
    xaxis: {
      lines: { show: false }
    },
    yaxis: {
      lines: { show: true }
    }
  };

  yaxis = {
    labels: {
      style: {
        colors: '#7a7a7a',
        fontFamily: 'SF Pro Text, system-ui, sans-serif',
        fontSize: '12px'
      },
      formatter: (val: number) => {
        return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }
    }
  };

  tooltip = {
    theme: 'light',
    y: {
      formatter: (val: number) => `$${val.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
    }
  };

  // Configurações reativas baseadas nos dados filtrados
  series = computed(() => [{
    name: 'Preço Atual',
    data: this.cryptoData().map(c => c.current_price)
  }]);

  xaxis = computed(() => ({
    categories: this.cryptoData().map(c => c.symbol.toUpperCase()),
    labels: {
      style: {
        colors: '#7a7a7a',
        fontFamily: 'SF Pro Text, system-ui, sans-serif',
        fontSize: '12px'
      }
    },
    axisBorder: { show: false },
    axisTicks: { show: false }
  }));
}