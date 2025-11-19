import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeoDepartamentosComponent } from './geo-departamentos.component';

describe('GeoDepartamentosComponent', () => {
  let component: GeoDepartamentosComponent;
  let fixture: ComponentFixture<GeoDepartamentosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GeoDepartamentosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GeoDepartamentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
