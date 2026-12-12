import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router-dom';
import { useEventFilters } from '../hooks/useEventFilters';
import { renderWithProviders } from '../test/utils';
import { Filters } from './Filters';

function Harness() {
  const state = useEventFilters();
  const location = useLocation();
  return (
    <>
      <Filters {...state} />
      <output data-testid="search">{location.search}</output>
    </>
  );
}

const search = () => screen.getByTestId('search').textContent;

describe('Filters', () => {
  it('reads existing filters from the URL', () => {
    renderWithProviders(<Harness />, { route: '/?category=sports&name=derby' });

    expect(screen.getAllByLabelText(/category/i)[0]).toHaveValue('sports');
    expect(screen.getAllByLabelText(/event name/i)[0]).toHaveValue('derby');
  });

  it('writes the debounced text filter to the URL, not every keystroke', async () => {
    renderWithProviders(<Harness />);

    await userEvent.type(screen.getAllByLabelText(/event name/i)[0], 'rock');
    expect(search()).toBe(''); // not yet: still debouncing

    await waitFor(() => expect(search()).toBe('?name=rock'));
  });

  it('writes select filters immediately and Clear removes everything', async () => {
    renderWithProviders(<Harness />, { route: '/?name=rock' });

    await userEvent.selectOptions(screen.getAllByLabelText(/category/i)[0], 'theatre');
    expect(search()).toContain('category=theatre');

    await userEvent.click(screen.getAllByRole('button', { name: /clear filters/i })[0]);
    expect(search()).toBe('');
    expect(screen.getAllByLabelText(/event name/i)[0]).toHaveValue('');
  });
});
