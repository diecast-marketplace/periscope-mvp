
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import LoginScreen from '../LoginScreen';

describe('LoginScreen', () => {
  it('renders correctly', () => {
    const { getByPlaceholderText, getByText } = render(<LoginScreen />);
    
    expect(getByPlaceholderText('Email')).toBeVisible();
    expect(getByPlaceholderText('Password')).toBeVisible();
    expect(getByText('Login')).toBeVisible();
    expect(getByText("Don't have an account? Sign Up")).toBeVisible();
  });
});
