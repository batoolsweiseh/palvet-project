import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import FiltersSection from '../FiltersSection';

const defaultProps = {
  searchTerm: '',
  setSearchTerm: jest.fn(),
  selectedCity: 'all',
  setSelectedCity: jest.fn(),
  selectedSpecialty: 'all',
  setSelectedSpecialty: jest.fn(),
  selectedHours: 'all',
  setSelectedHours: jest.fn(),
  selectedServices: [],
  handleServiceToggle: jest.fn(),
  showFilters: true,
  setShowFilters: jest.fn(),
  clearAllFilters: jest.fn(),
  getActiveFiltersCount: () => 0,
};

describe('FiltersSection', () => {
  test('renders search input and filters toggle button', () => {
    render(<FiltersSection {...defaultProps} />);
    expect(screen.getByPlaceholderText(/ابحث باسم العيادة أو العنوان/i)).toBeInTheDocument();
    expect(screen.getByText(/الفلاتر/i)).toBeInTheDocument();
  });

  test('calls setSearchTerm on search input change', () => {
    render(<FiltersSection {...defaultProps} />);
    const input = screen.getByPlaceholderText(/ابحث باسم العيادة أو العنوان/i);
    fireEvent.change(input, { target: { value: 'test' } });
    expect(defaultProps.setSearchTerm).toHaveBeenCalledWith('test');
  });

  test('toggles filter visibility when filter toggle button is clicked', () => {
    render(<FiltersSection {...defaultProps} />);
    const button = screen.getByText(/الفلاتر/i);
    fireEvent.click(button);
    expect(defaultProps.setShowFilters).toHaveBeenCalled();
  });

  test('calls clearAllFilters when clear button is clicked and active filters exist', () => {
    const props = {
      ...defaultProps,
      getActiveFiltersCount: () => 1,
    };
    render(<FiltersSection {...props} />);
    const clearButton = screen.getByText(/مسح الكل/i);
    fireEvent.click(clearButton);
    expect(props.clearAllFilters).toHaveBeenCalled();
  });

  test('renders selected services tags and allows removal', () => {
    const props = {
      ...defaultProps,
      selectedServices: ['Service1'],
    };
    render(<FiltersSection {...props} />);
    expect(screen.getByText('Service1')).toBeInTheDocument();
    const removeButton = screen.getByLabelText(/إزالة Service1/i);
    fireEvent.click(removeButton);
    expect(props.handleServiceToggle).toHaveBeenCalledWith('Service1');
  });
});
