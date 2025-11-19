import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EntradaMaterialComponent } from './entrada-material.component';

describe('EntradaMaterialComponent', () => {
  let component: EntradaMaterialComponent;
  let fixture: ComponentFixture<EntradaMaterialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EntradaMaterialComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EntradaMaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
