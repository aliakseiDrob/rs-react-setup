import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorTrigger } from './ErrorTrigger';
import { App } from '../App';

function renderWithBoundary() {
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  const user = userEvent.setup();
  render(
    <ErrorBoundary>
      <ErrorTrigger />
    </ErrorBoundary>,
  );
  return { consoleErrorSpy, user };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('ErrorBoundary — fallback and reset', () => {
  it('catches render errors, logs them, and resets cleanly on Try again', async () => {
    const { consoleErrorSpy, user } = renderWithBoundary();

    await user.click(screen.getByRole('button', { name: 'Test error boundary' }));

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'An unexpected error occurred while rendering this section.',
    );
    expect(screen.queryByText(/Test render error triggered by user/iu)).not.toBeInTheDocument();

    const boundaryLogCall = consoleErrorSpy.mock.calls.find(
      ([firstArg, secondArg]) =>
        firstArg instanceof Error &&
        firstArg.message === 'Test render error triggered by user' &&
        typeof secondArg === 'string' &&
        secondArg.includes('ErrorTrigger'),
    );
    expect(boundaryLogCall).toBeDefined();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    const resetTriggerButton = screen.getByRole('button', {
      name: 'Test error boundary',
    });
    expect(resetTriggerButton).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Something went wrong' })).not.toBeInTheDocument();

    await user.click(resetTriggerButton);
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
  });
});

describe('ErrorBoundary — reload and App layout', () => {
  it('calls window.location.reload when Reload is clicked', async () => {
    const reloadMock = vi.fn();
    vi.stubGlobal('location', { ...window.location, reload: reloadMock });
    const { user } = renderWithBoundary();

    await user.click(screen.getByRole('button', { name: 'Test error boundary' }));
    await user.click(screen.getByRole('button', { name: 'Reload' }));

    expect(reloadMock).toHaveBeenCalledTimes(1);
  });

  it('keeps the App header visible while replacing main content on error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Test error boundary' }));

    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });
});
