import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VehiculosqrComponent } from './vehiculosqr.component';

describe('VehiculosqrComponent', () => {
  let component: VehiculosqrComponent;
  let fixture: ComponentFixture<VehiculosqrComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VehiculosqrComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VehiculosqrComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
