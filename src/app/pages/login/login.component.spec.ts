import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let initializeSpy: jasmine.Spy;
  let renderButtonSpy: jasmine.Spy;

  beforeEach(async () => {
    initializeSpy = jasmine.createSpy('initialize');
    renderButtonSpy = jasmine.createSpy('renderButton');

    (window as unknown as { google: unknown }).google = {
      accounts: {
        id: {
          initialize: initializeSpy,
          renderButton: renderButtonSpy,
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent, HttpClientTestingModule],
      providers: [
        {
          provide: Router,
          useValue: { navigate: jasmine.createSpy('navigate') },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes Google with FedCM support', () => {
    const script = document.head.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]',
    ) as HTMLScriptElement | null;
    expect(script).not.toBeNull();

    script?.onload?.(new Event('load'));

    expect(initializeSpy).toHaveBeenCalled();
    const config = initializeSpy.calls.argsFor(0)[0] as {
      use_fedcm_for_prompt?: boolean;
      itp_support?: boolean;
    };
    expect(config.use_fedcm_for_prompt).toBeTrue();
    expect(config.itp_support).toBeTrue();
  });
});
