import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GpstransportadoraComponent } from './gpstransportadora.component';

describe('GpstransportadoraComponent', () => {
  let component: GpstransportadoraComponent;
  let fixture: ComponentFixture<GpstransportadoraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GpstransportadoraComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GpstransportadoraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
