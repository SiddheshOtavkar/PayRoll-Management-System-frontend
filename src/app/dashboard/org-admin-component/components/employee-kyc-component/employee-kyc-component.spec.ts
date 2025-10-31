import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeKycComponent } from './employee-kyc-component';

describe('EmployeeKycComponent', () => {
  let component: EmployeeKycComponent;
  let fixture: ComponentFixture<EmployeeKycComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeKycComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeKycComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
