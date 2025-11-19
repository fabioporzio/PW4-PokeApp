import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FrameGlass } from './frame-glass';

describe('FrameGlass', () => {
  let component: FrameGlass;
  let fixture: ComponentFixture<FrameGlass>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FrameGlass]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FrameGlass);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
