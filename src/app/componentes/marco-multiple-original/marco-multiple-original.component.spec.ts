import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarcoMultipleOriginalComponent } from './marco-multiple-original.component';

describe('MarcoMultipleOriginalComponent', () => {
  let component: MarcoMultipleOriginalComponent;
  let fixture: ComponentFixture<MarcoMultipleOriginalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MarcoMultipleOriginalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MarcoMultipleOriginalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
