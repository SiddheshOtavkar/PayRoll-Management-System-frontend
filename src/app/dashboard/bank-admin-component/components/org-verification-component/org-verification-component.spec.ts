import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgVerificationComponent } from './org-verification-component';

describe('OrgVerificationComponent', () => {
  let component: OrgVerificationComponent;
  let fixture: ComponentFixture<OrgVerificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrgVerificationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrgVerificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
