import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaultsDetail } from './faults-detail';

describe('FaultsDetail', () => {
  let component: FaultsDetail;
  let fixture: ComponentFixture<FaultsDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaultsDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FaultsDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
