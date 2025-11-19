import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgramarViajesComponent } from './programar-viajes.component';

describe('ProgramarViajesComponent', () => {
  let component: ProgramarViajesComponent;
  let fixture: ComponentFixture<ProgramarViajesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProgramarViajesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProgramarViajesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
