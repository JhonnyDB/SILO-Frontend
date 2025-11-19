import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapaIndicadorComponent } from './mapa-indicador.component';

describe('MapaIndicadorComponent', () => {
  let component: MapaIndicadorComponent;
  let fixture: ComponentFixture<MapaIndicadorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MapaIndicadorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapaIndicadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
