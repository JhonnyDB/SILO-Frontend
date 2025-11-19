import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModuloChoferVehiculoComponent } from './modulo-chofer-vehiculo.component';

describe('ModuloChoferVehiculoComponent', () => {
  let component: ModuloChoferVehiculoComponent;
  let fixture: ComponentFixture<ModuloChoferVehiculoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModuloChoferVehiculoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModuloChoferVehiculoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
