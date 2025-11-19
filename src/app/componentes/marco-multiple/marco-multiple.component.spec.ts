import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarcoMultipleComponent } from './marco-multiple.component';

describe('MarcoMultipleComponent', () => {
  let component: MarcoMultipleComponent;
  let fixture: ComponentFixture<MarcoMultipleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MarcoMultipleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MarcoMultipleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
