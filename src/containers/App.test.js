import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

const users = [
    { id: 1, name: 'Leanne Graham', email: 'a@example.com' },
    { id: 2, name: 'Ervin Howell', email: 'b@example.com' }
];
const reply = (status, body) => Promise.resolve({
    ok: status < 400, status, json: () => Promise.resolve(body)
});
const errorText = /could not load the robots/i;

beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    global.fetch = jest.fn(() => reply(200, users));
});
afterEach(() => jest.restoreAllMocks());

test('shows the robots and filters them by name', async () => {
    render(<App />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(await screen.findByText('Leanne Graham')).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('Search Robots...'), { target: { value: 'ERVIN' } });
    expect(screen.queryByText('Leanne Graham')).not.toBeInTheDocument();
    expect(screen.getByText('Ervin Howell')).toBeInTheDocument();
});

test('shows a message when there is no connection', async () => {
    global.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')));
    render(<App />);
    expect(await screen.findByText(errorText)).toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
});

test('shows a message when the server answers with an error', async () => {
    global.fetch = jest.fn(() => reply(500, [{ id: 9, name: 'not a user' }]));
    render(<App />);
    expect(await screen.findByText(errorText)).toBeInTheDocument();
});

test('keeps the robots on screen when a later request fails', async () => {
    render(<App />);
    await screen.findByText('Leanne Graham');
    global.fetch = jest.fn(() => reply(500, []));
    fireEvent.click(screen.getByText('Click Me!'));
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(screen.getByText('Leanne Graham')).toBeInTheDocument();
});

test('asks robohash for 200x200 pictures', async () => {
    render(<App />);
    await screen.findByText('Leanne Graham');
    expect(screen.getAllByAltText('Robots')[0])
        .toHaveAttribute('src', 'https://robohash.org/1?size=200x200');
});
