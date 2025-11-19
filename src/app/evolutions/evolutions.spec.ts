import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Evolutions } from './evolutions';

describe('Evolutions', () => {
  let component: Evolutions;
  let fixture: ComponentFixture<Evolutions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Evolutions]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Evolutions);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
