import React, { useState } from 'react';
import { reduxRender, screen, fireEvent } from '../../../test-utils';
import { Overlay } from './Overlay';

describe('Overlay', () => {
  function TestPage() {
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState('');

    return (
      <div>
        <button onClick={() => setIsOpen(true)}>Open settings</button>
        <button>Somewhere else</button>
        {isOpen && (
          // The inline function is intentional: most overlays are closed this way,
          // so `closeOverlay` changes every time the parent renders.
          <Overlay
            title="Settings"
            ariaLabel="Settings"
            closeOverlay={() => setIsOpen(false)}
          >
            <input
              aria-label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Overlay>
        )}
      </div>
    );
  }

  function openOverlay() {
    reduxRender(<TestPage />);
    const opener = screen.getByRole('button', { name: 'Open settings' });
    opener.focus();
    fireEvent.click(opener);
    return opener;
  }

  it('is exposed as a dialog, not as a second main landmark', () => {
    openOverlay();

    expect(
      screen.getByRole('dialog', { name: 'Settings' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('main')).not.toBeInTheDocument();
  });

  it('moves focus into the overlay when it opens', () => {
    openOverlay();

    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('keeps focus on the current field when the parent re-renders', () => {
    openOverlay();
    const input = screen.getByRole('textbox', { name: 'Name' });

    input.focus();
    fireEvent.change(input, { target: { value: 'a' } });

    expect(input).toHaveValue('a');
    expect(input).toHaveFocus();
  });

  it('returns focus to the opener when closed with the close button', () => {
    const opener = openOverlay();
    const closeButton = screen.getByRole('button', {
      name: 'Close Settings overlay'
    });

    closeButton.focus();
    fireEvent.click(closeButton);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('returns focus to the opener when closed with Escape', () => {
    const opener = openOverlay();

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('does not take focus back if it has already moved elsewhere', () => {
    openOverlay();
    const elsewhere = screen.getByRole('button', { name: 'Somewhere else' });

    elsewhere.focus();
    fireEvent.click(elsewhere);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(elsewhere).toHaveFocus();
  });
});
