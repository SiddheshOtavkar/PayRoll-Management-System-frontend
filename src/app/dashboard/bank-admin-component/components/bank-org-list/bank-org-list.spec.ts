import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankOrgList } from './bank-org-list';

describe('BankOrgList', () => {
  let component: BankOrgList;
  let fixture: ComponentFixture<BankOrgList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankOrgList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BankOrgList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
