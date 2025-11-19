import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypeDetails } from './type-details';

describe('TypeDetails', () => {
  let component: TypeDetails;
  let fixture: ComponentFixture<TypeDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypeDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypeDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
