import { TestBed } from '@angular/core/testing';

import { ReingresoService } from './reingreso.service';

describe('ReingresoService', () => {
  let service: ReingresoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReingresoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
