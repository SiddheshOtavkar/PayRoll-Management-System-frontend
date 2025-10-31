import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewOrgKycComponent } from './view-org-kyc-component';

describe('ViewOrgKycComponent', () => {
  let component: ViewOrgKycComponent;
  let fixture: ComponentFixture<ViewOrgKycComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewOrgKycComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewOrgKycComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
