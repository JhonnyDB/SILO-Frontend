import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GpsvehiculosComponent } from './gpsvehiculos.component';

describe('GpsvehiculosComponent', () => {
  let component: GpsvehiculosComponent;
  let fixture: ComponentFixture<GpsvehiculosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GpsvehiculosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GpsvehiculosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
