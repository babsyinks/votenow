
import { render, screen } from '@testing-library/react';
import HeroSectionLink from 'features/home/components/HeroSectionLink';
import { useSelector } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { BlockProps } from 'components/ui/Block';
import { ButtonProps } from 'components/ui/Button';
import { vi, type Mock } from 'vitest';


vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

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
  const mockUseSelector = useSelector as Mock;
  const renderComponent = (props = { userIsAuthenticated: true }) =>
    render(
      <MemoryRouter>
        <HeroSectionLink {...props} />
      </MemoryRouter>
    );

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders vote button for authenticated users when election is ongoing', () => {
    mockUseSelector.mockReturnValue('active_election_live');

    renderComponent({ userIsAuthenticated: true });

    const button = screen.getAllByTestId('button')[0];
    expect(button).toHaveTextContent('Go to Voting Page');
    expect(button.className).toContain('secondary-btn');

    const link = screen.getAllByRole('link')[0];
    expect(link).toHaveAttribute('href', '/vote');
  });

  it('renders results button for authenticated users when election ended', () => {
    mockUseSelector.mockReturnValue('active_election_ended');

    renderComponent({ userIsAuthenticated: true });

    const button = screen.getAllByTestId('button')[0];
    expect(button).toHaveTextContent('Go to Results Page');
    expect(button.className).toContain('neutral-btn');
    expect(button.className).toContain('bg-grey-mute');

    const link = screen.getAllByRole('link')[0];
    expect(link).toHaveAttribute('href', '/results');
  });

  it('renders sign in and sign up buttons for unauthenticated users', () => {
    mockUseSelector.mockReturnValue('active_preElectionCountdown');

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
