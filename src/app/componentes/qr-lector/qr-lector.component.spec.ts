import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QrLectorComponent } from './qr-lector.component';

describe('QrLectorComponent', () => {
  let component: QrLectorComponent;
  let fixture: ComponentFixture<QrLectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QrLectorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QrLectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
