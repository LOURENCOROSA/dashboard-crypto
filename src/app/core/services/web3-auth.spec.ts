import { TestBed } from '@angular/core/testing';

import { Web3Auth } from './web3-auth';

describe('Web3Auth', () => {
  let service: Web3Auth;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Web3Auth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
