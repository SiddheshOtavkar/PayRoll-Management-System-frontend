import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadEmpKyc } from './upload-emp-kyc';

describe('UploadEmpKyc', () => {
  let component: UploadEmpKyc;
  let fixture: ComponentFixture<UploadEmpKyc>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UploadEmpKyc]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UploadEmpKyc);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
