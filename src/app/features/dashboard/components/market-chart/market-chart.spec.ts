import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarketChartComponent } from './market-chart';

// Mock global ResizeObserver for ApexCharts in testing environment
if (typeof global !== 'undefined' && !global.ResizeObserver) {
  class MockResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  global.ResizeObserver = MockResizeObserver;
}

describe('MarketChart', () => {
  let component: MarketChartComponent;
  let fixture: ComponentFixture<MarketChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarketChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MarketChartComponent);
    component = fixture.componentInstance;
    
    // Fornece o input requerido pelo component
    fixture.componentRef.setInput('cryptoData', []);
    
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
