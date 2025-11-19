import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecepcionEnvioComponent } from './recepcion-envio.component';

describe('RecepcionEnvioComponent', () => {
  let component: RecepcionEnvioComponent;
  let fixture: ComponentFixture<RecepcionEnvioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RecepcionEnvioComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RecepcionEnvioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
