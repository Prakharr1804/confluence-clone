import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from '../app/login/page';
import Register from '../app/register/page';
import axios from 'axios';
import { useRouter } from 'next/navigation';

jest.mock('axios');

describe('Authentication UI', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockImplementation(() => ({ push: mockPush }));
  });

  describe('Login Page', () => {
    it('renders login form', () => {
      render(<Login />);
      expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
    });

    it('handles successful login', async () => {
      (axios.post as jest.Mock).mockResolvedValueOnce({
        data: { token: 'fake-token' }
      });

      render(<Login />);

      fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
      fireEvent.click(screen.getByRole('button', { name: /login/i }));

      await waitFor(() => {
        expect(localStorage.getItem('token')).toBe('fake-token');
        expect(mockPush).toHaveBeenCalledWith('/');
      });
    });
  });

  describe('Register Page', () => {
    it('renders register form', () => {
      render(<Register />);
      expect(screen.getByPlaceholderText('Name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument();
    });

    it('handles successful registration', async () => {
      (axios.post as jest.Mock).mockResolvedValueOnce({
        data: { token: 'fake-token' }
      });

      render(<Register />);

      fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Test User' } });
      fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
      fireEvent.click(screen.getByRole('button', { name: /register/i }));

      await waitFor(() => {
        expect(localStorage.getItem('token')).toBe('fake-token');
        expect(mockPush).toHaveBeenCalledWith('/');
      });
    });
  });
});
