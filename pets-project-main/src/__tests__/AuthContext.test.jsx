import React from 'react';
import { render, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { supabase } from '../utils/supabase';

// Mock Supabase
jest.mock('../utils/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: jest.fn().mockReturnValue({ data: { subscription: { unsubscribe: jest.fn() } } }),
      signInWithPassword: jest.fn(),
      signOut: jest.fn()
    },
    from: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn()
  }
}));

const TestComponent = () => {
  const { isAuthenticated, user } = useAuth();
  return (
    <div>
      <span data-testid="auth-status">{isAuthenticated ? 'Authenticated' : 'Guest'}</span>
      {user && <span data-testid="user-name">{user.name}</span>}
    </div>
  );
};

describe('AuthContext', () => {
  test('should initialize as unauthenticated when no session exists', async () => {
    let getByTestId;
    await act(async () => {
      const rendered = render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      getByTestId = rendered.getByTestId;
    });

    expect(getByTestId('auth-status').textContent).toBe('Guest');
  });

  test('should authenticate when a session exists', async () => {
    supabase.auth.getSession.mockResolvedValueOnce({
      data: { session: { user: { id: '123', email: 'test@test.com' } } }
    });

    localStorage.setItem('userData', JSON.stringify({ id: '123', name: 'Test User', type: 'petowner' }));

    let getByTestId;
    await act(async () => {
      const rendered = render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      getByTestId = rendered.getByTestId;
    });

    expect(getByTestId('auth-status').textContent).toBe('Authenticated');
    expect(getByTestId('user-name').textContent).toBe('Test User');
  });
});
