import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ControlSeguimientoComponent } from './control-seguimiento.component';

describe('ControlSeguimientoComponent', () => {
  let component: ControlSeguimientoComponent;
  let fixture: ComponentFixture<ControlSeguimientoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ControlSeguimientoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ControlSeguimientoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
