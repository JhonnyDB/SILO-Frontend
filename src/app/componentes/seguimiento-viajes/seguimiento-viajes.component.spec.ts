import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeguimientoViajesComponent } from './seguimiento-viajes.component';

describe('SeguimientoViajesComponent', () => {
  let component: SeguimientoViajesComponent;
  let fixture: ComponentFixture<SeguimientoViajesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeguimientoViajesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeguimientoViajesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
