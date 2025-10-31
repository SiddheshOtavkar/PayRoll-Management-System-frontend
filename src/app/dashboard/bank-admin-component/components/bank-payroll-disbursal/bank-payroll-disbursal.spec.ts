import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankPayrollDisbursal } from './bank-payroll-disbursal';

describe('BankPayrollDisbursal', () => {
  let component: BankPayrollDisbursal;
  let fixture: ComponentFixture<BankPayrollDisbursal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankPayrollDisbursal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BankPayrollDisbursal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
