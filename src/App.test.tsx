import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('CleanEnergy app shell', () => {
  it('renders the Release 1 login experience', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', {
        name: /monitor solar performance with confidence/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });
});
