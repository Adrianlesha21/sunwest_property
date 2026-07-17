import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../App';

describe('Auth E2E Tests (F1)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem('is_auth_test', 'true');
  });

  // T1_F1_01_successful_login
  it('T1_F1_01_successful_login: redirects to dashboard on successful login and stores token', async () => {
    render(<App />);
    
    // The App redirects unauthenticated users to /login page by default
    const loginPage = await screen.findByTestId('login-page');
    expect(loginPage).toBeInTheDocument();

    const form = screen.getByTestId('login-form');
    const usernameInput = screen.getByTestId('username-input');
    const passwordInput = screen.getByTestId('password-input');
    const submitBtn = screen.getByTestId('login-submit');

    fireEvent.change(usernameInput, { target: { value: 'admin' } });
    fireEvent.change(passwordInput, { target: { value: 'password' } });
    fireEvent.submit(form);

    // Verify redirection to dashboard
    const dashboardPage = await screen.findByTestId('dashboard-page');
    expect(dashboardPage).toBeInTheDocument();

    // Check localStorage state
    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.currentUser).toEqual({ username: 'admin', email: 'admin@example.com' });
  });

  // T1_F1_02_successful_signup
  it('T1_F1_02_successful_signup: successfully registers user and logs them in', async () => {
    // We navigate to /signup or directly simulate a click, but since the placeholders don't have links yet, 
    // we can change the location or render after setting mock state, or trigger routing.
    // In our test, we'll try to find the signup page elements if we were on /signup page.
    window.history.pushState({}, '', '/signup');
    render(<App />);

    const signupPage = await screen.findByTestId('signup-page');
    expect(signupPage).toBeInTheDocument();

    const form = screen.getByTestId('signup-form');
    const usernameInput = screen.getByTestId('username-input');
    const emailInput = screen.getByTestId('email-input');
    const passwordInput = screen.getByTestId('password-input');
    const submitBtn = screen.getByTestId('signup-submit');

    fireEvent.change(usernameInput, { target: { value: 'newuser' } });
    fireEvent.change(emailInput, { target: { value: 'newuser@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'securepassword123' } });
    fireEvent.submit(form);

    const dashboardPage = await screen.findByTestId('dashboard-page');
    expect(dashboardPage).toBeInTheDocument();

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.currentUser).toEqual({ username: 'newuser', email: 'newuser@example.com' });
  });

  // T1_F1_03_logout_flow
  it('T1_F1_03_logout_flow: logs out the user and cleans session', async () => {
    // Seed authenticated session in localStorage
    const mockSession = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockSession));
    
    render(<App />);
    
    const dashboardPage = await screen.findByTestId('dashboard-page');
    expect(dashboardPage).toBeInTheDocument();

    const logoutBtn = screen.getByTestId('logout-button');
    fireEvent.click(logoutBtn);

    const loginPage = await screen.findByTestId('login-page');
    expect(loginPage).toBeInTheDocument();

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.currentUser).toBeNull();
  });

  // T1_F1_04_unauthorized_route_guard
  it('T1_F1_04_unauthorized_route_guard: redirects unauthenticated user from dashboard to login', async () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const loginPage = await screen.findByTestId('login-page');
    expect(loginPage).toBeInTheDocument();
  });

  // T1_F1_05_authenticated_login_bypass
  it('T1_F1_05_authenticated_login_bypass: redirects authenticated user from login back to dashboard', async () => {
    const mockSession = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockSession));
    
    window.history.pushState({}, '', '/login');
    render(<App />);

    const dashboardPage = await screen.findByTestId('dashboard-page');
    expect(dashboardPage).toBeInTheDocument();
  });

  // T2_F1_01_invalid_credentials
  it('T2_F1_01_invalid_credentials: shows error on invalid credentials', async () => {
    render(<App />);
    
    const loginPage = await screen.findByTestId('login-page');
    expect(loginPage).toBeInTheDocument();

    const form = screen.getByTestId('login-form');
    const usernameInput = screen.getByTestId('username-input');
    const passwordInput = screen.getByTestId('password-input');

    fireEvent.change(usernameInput, { target: { value: 'wronguser' } });
    fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });
    fireEvent.submit(form);

    const errorMsg = await screen.findByTestId('auth-error');
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg.textContent).toContain('Invalid credentials');
  });

  // T2_F1_02_login_blank_fields
  it('T2_F1_02_login_blank_fields: blocks submission on blank fields', async () => {
    render(<App />);
    
    const form = screen.getByTestId('login-form');
    const submitBtn = screen.getByTestId('login-submit');

    // Click submit with blank inputs
    fireEvent.submit(form);

    // Expecting either standard required validation to block login or custom error
    const errorMsg = await screen.findByTestId('auth-error');
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg.textContent).toMatch(/required|empty/i);
  });

  // T2_F1_03_signup_username_collision
  it('T2_F1_03_signup_username_collision: blocks signup if username already exists', async () => {
    // Seed existing user info
    const mockSession = {
      currentUser: null,
      units: [],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 },
      registeredUsers: [{ username: 'admin', email: 'admin@example.com' }] // custom check logic
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockSession));

    window.history.pushState({}, '', '/signup');
    render(<App />);

    const form = screen.getByTestId('signup-form');
    const usernameInput = screen.getByTestId('username-input');
    const emailInput = screen.getByTestId('email-input');
    const passwordInput = screen.getByTestId('password-input');

    fireEvent.change(usernameInput, { target: { value: 'admin' } });
    fireEvent.change(emailInput, { target: { value: 'newemail@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'somepassword' } });
    fireEvent.submit(form);

    const errorMsg = await screen.findByTestId('auth-error');
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg.textContent).toContain('already exists');
  });

  // T2_F1_04_password_complexity
  it('T2_F1_04_password_complexity: validation rules require password length restrictions', async () => {
    window.history.pushState({}, '', '/signup');
    render(<App />);

    const form = screen.getByTestId('signup-form');
    const usernameInput = screen.getByTestId('username-input');
    const emailInput = screen.getByTestId('email-input');
    const passwordInput = screen.getByTestId('password-input');

    fireEvent.change(usernameInput, { target: { value: 'validuser' } });
    fireEvent.change(emailInput, { target: { value: 'valid@example.com' } });
    fireEvent.change(passwordInput, { target: { value: '123' } }); // Short password
    fireEvent.submit(form);

    const errorMsg = await screen.findByTestId('auth-error');
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg.textContent).toMatch(/length|complexity|short/i);
  });

  // T2_F1_05_email_format_validation
  it('T2_F1_05_email_format_validation: validates correct email format during signup', async () => {
    window.history.pushState({}, '', '/signup');
    render(<App />);

    const form = screen.getByTestId('signup-form');
    const usernameInput = screen.getByTestId('username-input');
    const emailInput = screen.getByTestId('email-input');
    const passwordInput = screen.getByTestId('password-input');

    fireEvent.change(usernameInput, { target: { value: 'validuser' } });
    fireEvent.change(emailInput, { target: { value: 'invalid-email-format' } }); // Invalid email
    fireEvent.change(passwordInput, { target: { value: 'validpassword123' } });
    fireEvent.submit(form);

    const errorMsg = await screen.findByTestId('auth-error');
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg.textContent).toMatch(/email/i);
  });
});
