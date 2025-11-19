import { TestBed } from '@angular/core/testing';

import { EntradaMaterialService } from './entrada-material.service';

describe('EntradaMaterialService', () => {
  let service: EntradaMaterialService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EntradaMaterialService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
