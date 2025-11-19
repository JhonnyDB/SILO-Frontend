import { TestBed } from '@angular/core/testing';

import { MarcoMultipleService } from './marco-multiple.service';

describe('MarcoMultipleService', () => {
  let service: MarcoMultipleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MarcoMultipleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
