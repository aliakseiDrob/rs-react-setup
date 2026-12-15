import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { UnitSelector } from './UnitSelector';

describe('UnitSelector', () => {
  it('renders label, options, and selects current metric units', () => {
    render(<UnitSelector units="metric" onChange={vi.fn()} />);

    const select = screen.getByLabelText('Units');
    expect(select).toBeInTheDocument();
    expect(select).toHaveValue('metric');
    expect(screen.getByRole('option', { name: 'Metric (°C)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Imperial (°F)' })).toBeInTheDocument();
  });

  it('reflects imperial value when passed via props', () => {
    render(<UnitSelector units="imperial" onChange={vi.fn()} />);

    expect(screen.getByLabelText('Units')).toHaveValue('imperial');
  });

  it('calls onChange with selected valid units', () => {
    const onChange = vi.fn();
    render(<UnitSelector units="metric" onChange={onChange} />);

    const select = screen.getByLabelText('Units');
    fireEvent.change(select, { target: { value: 'imperial' } });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('imperial');
  });

  it('does not call onChange when value fails isUnits guard', () => {
    const onChange = vi.fn();
    render(<UnitSelector units="metric" onChange={onChange} />);

    const select = screen.getByLabelText('Units');
    fireEvent.change(select, { target: { value: 'kelvin' } });

    expect(onChange).not.toHaveBeenCalled();
  });
});
