import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dropdown from '../../components/ui/Dropdown.jsx';

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

function Harness() {
  const [value, setValue] = useState('a');
  return <Dropdown label="Sort" options={OPTIONS} value={value} onChange={setValue} />;
}

describe('Dropdown (UI test)', () => {
  test('opens, selects an option, and closes', async () => {
    render(<Harness />);

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /sort/i }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Beta' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /beta/i })).toBeInTheDocument();
  });

  test('closes on Escape key', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: /sort/i }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
