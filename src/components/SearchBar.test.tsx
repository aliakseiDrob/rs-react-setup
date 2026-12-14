import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('renders label, input, and submit button', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    const input = screen.getByLabelText('City');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'Enter city name...');
    expect(input).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it('updates input value when user types', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    const input = screen.getByLabelText('City');
    fireEvent.change(input, { target: { value: 'Minsk' } });

    expect(input).toHaveValue('Minsk');
  });

  it('calls onSearch with trimmed query when form is submitted', () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    const input = screen.getByLabelText('City');
    fireEvent.change(input, { target: { value: '  London  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('London');
  });

  it('does not call onSearch when input is empty or whitespace only', () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    const submitButton = screen.getByRole('button', { name: 'Search' });
    fireEvent.click(submitButton);

    const input = screen.getByLabelText('City');
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(submitButton);

    expect(onSearch).not.toHaveBeenCalled();
  });
});
