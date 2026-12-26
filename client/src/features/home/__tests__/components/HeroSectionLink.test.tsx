
import { render, screen } from '@testing-library/react';
import HeroSectionLink from 'features/home/components/HeroSectionLink';
import { MemoryRouter } from 'react-router-dom';
import { BlockProps } from 'components/ui/Block';
import { ButtonProps } from 'components/ui/Button';
import { vi } from 'vitest';


vi.mock('components/ui/Block', () => ({
  default: ({ children, ...props }: BlockProps) => (
    <div data-testid="block" {...props}>
      {children}
    </div>
  ),
}));

vi.mock('components/ui/Button', () => ({
  default: ({ children, ...props }: ButtonProps) => (
    <button data-testid="button" {...props}>
      {children}
    </button>
  ),
}));

describe('HeroSectionLink', () => {
  const renderComponent = (props = { userIsAuthenticated: true }) =>
    render(
      <MemoryRouter>
        <HeroSectionLink {...props} />
      </MemoryRouter>
    );

  it('renders only a dashboard button for authenticated users', () => {
    renderComponent({ userIsAuthenticated: true });

    expect(screen.getAllByTestId('button')).toHaveLength(1);
    expect(screen.getByTestId('button')).toHaveTextContent('Go to Dashboard');
    expect(screen.getByRole('link')).toHaveAttribute('href', '/dashboard');
  });

  it('renders sign in and sign up buttons for unauthenticated users', () => {
    renderComponent({ userIsAuthenticated: false });

    const buttons = screen.getAllByTestId('button');
    expect(buttons).toHaveLength(2);

    expect(buttons[0]).toHaveTextContent('Sign Up');
    expect(buttons[0].className).toContain('hero-sign-up-btn');

    expect(buttons[1]).toHaveTextContent('Sign In');
    expect(buttons[1].className).toContain('hero-sign-in-btn');

    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/signup-start');
    expect(links[1]).toHaveAttribute('href', '/signin');
  });
});
