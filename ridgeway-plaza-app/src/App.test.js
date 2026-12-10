import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve([]),
    })
  );
});

test('renders the hero title', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: /ridgeway plaza/i })).toBeInTheDocument();
});
