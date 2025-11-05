import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaultsPage } from './faults-page';

describe('FaultsPage', () => {
  let component: FaultsPage;
  let fixture: ComponentFixture<FaultsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaultsPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FaultsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
