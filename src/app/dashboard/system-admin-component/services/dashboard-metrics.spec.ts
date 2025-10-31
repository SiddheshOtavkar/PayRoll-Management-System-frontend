import { TestBed } from '@angular/core/testing';

import { DashboardMetrics } from './dashboard-metrics';

describe('DashboardMetrics', () => {
  let service: DashboardMetrics;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DashboardMetrics);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
