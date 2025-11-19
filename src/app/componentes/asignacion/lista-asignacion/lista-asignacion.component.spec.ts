import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListaAsignacionComponent } from './lista-asignacion.component';

describe('ListaAsignacionComponent', () => {
  let component: ListaAsignacionComponent;
  let fixture: ComponentFixture<ListaAsignacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListaAsignacionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListaAsignacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
