import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DivGlass } from './div-glass';

describe('DivGlass', () => {
  let component: DivGlass;
  let fixture: ComponentFixture<DivGlass>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DivGlass]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DivGlass);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
