import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext';

const TestComponent = () => {
  const { user, isAuthenticated, login, logout, updateUser } = useAuth();
  return (
    <div>
      <div>{isAuthenticated ? 'Logged In' : 'Logged Out'}</div>
      <div>User: {user ? user.name : 'None'}</div>
      <button onClick={() => login({ name: 'John' }, 'token123')}>Login</button>
      <button onClick={() => updateUser({ name: 'Jane' })}>Update User</button>
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('provides default auth state', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    expect(screen.getByText('Logged Out')).toBeInTheDocument();
    expect(screen.getByText('User: None')).toBeInTheDocument();
  });

  test('login updates auth state and localStorage', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    act(() => {
      screen.getByText('Login').click();
    });
    expect(screen.getByText('Logged In')).toBeInTheDocument();
    expect(screen.getByText('User: John')).toBeInTheDocument();
    expect(localStorage.getItem('authToken')).toBe('token123');
    expect(JSON.parse(localStorage.getItem('userData')).name).toBe('John');
  });

  test('updateUser updates user data', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    act(() => {
      screen.getByText('Login').click();
    });
    act(() => {
      screen.getByText('Update User').click();
    });
    expect(screen.getByText('User: Jane')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('userData')).name).toBe('Jane');
  });

  test('logout resets auth state and localStorage', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    act(() => {
      screen.getByText('Login').click();
    });
    await act(async () => {
      screen.getByText('Logout').click();
    });
    expect(await screen.findByText('Logged Out')).toBeInTheDocument();
    expect(screen.getByText('User: None')).toBeInTheDocument();
    expect(localStorage.getItem('authToken')).toBeNull();
    expect(localStorage.getItem('userData')).toBeNull();
  });
});
