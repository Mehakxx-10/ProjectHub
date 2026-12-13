import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from '../../components/ui/Modal.jsx';

describe('Modal (UI test)', () => {
  test('renders nothing when closed', () => {
    render(<Modal isOpen={false} onClose={() => {}} title="Hello">Body</Modal>);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('shows title + content when open and closes on Escape', async () => {
    const onClose = jest.fn();
    render(<Modal isOpen onClose={onClose} title="Hello">Body text</Modal>);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('Body text')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
