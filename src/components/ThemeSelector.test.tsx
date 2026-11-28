import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from '@testing-library/react';
import {
	afterEach,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from 'vite-plus/test';

import useTheme from 'Hooks/useTheme';
import { initializeTheme } from 'Utils/themeUtils';
import ThemeSelector from './ThemeSelector';
import ThemeToggle from './ThemeToggle';

let systemLight: boolean;
let media: MediaQueryList;
let stopTheme: () => void;

const ThemeStatus = () => {
	const { theme, preference } = useTheme();
	return <output data-testid="theme">{`${preference}:${theme}`}</output>;
};

describe('theme selection', () => {
	beforeEach(() => {
		const values = new Map<string, string>();
		vi.stubGlobal('localStorage', {
			getItem: (key: string) => values.get(key) ?? null,
			setItem: (key: string, value: string) => values.set(key, value),
			clear: () => values.clear(),
		});
		localStorage.clear();
		document.documentElement.dataset.theme = 'dark';
		systemLight = false;
		const events = new EventTarget();
		media = {
			get matches() {
				return systemLight;
			},
			media: '(prefers-color-scheme: light)',
			onchange: null,
			addEventListener: events.addEventListener.bind(events),
			removeEventListener: events.removeEventListener.bind(events),
			dispatchEvent: events.dispatchEvent.bind(events),
			addListener: vi.fn(),
			removeListener: vi.fn(),
		};
		vi.stubGlobal(
			'matchMedia',
			vi.fn(() => media)
		);
		stopTheme = initializeTheme();
	});

	afterEach(() => {
		cleanup();
		stopTheme();
		localStorage.clear();
		vi.unstubAllGlobals();
	});

	it('follows device appearance until an explicit theme is selected, and can return to device mode', () => {
		render(
			<>
				<ThemeSelector />
				<ThemeStatus />
			</>
		);
		const group = screen.getByRole('group', { name: 'Theme' });
		const device = within(group).getByRole('radio', { name: 'Device' });
		expect((device as HTMLInputElement).checked).toBe(true);
		expect(screen.getByTestId('theme').textContent).toBe('system:dark');

		act(() => {
			systemLight = true;
			media.dispatchEvent(new Event('change'));
		});
		expect(screen.getByTestId('theme').textContent).toBe('system:light');
		expect(document.documentElement.dataset.theme).toBe('light');

		fireEvent.click(within(group).getByRole('radio', { name: 'Dark' }));
		expect(localStorage.getItem('theme')).toBe('dark');
		expect(screen.getByTestId('theme').textContent).toBe('dark:dark');
		act(() => {
			systemLight = false;
			media.dispatchEvent(new Event('change'));
			systemLight = true;
			media.dispatchEvent(new Event('change'));
		});
		expect(screen.getByTestId('theme').textContent).toBe('dark:dark');

		fireEvent.click(within(group).getByRole('radio', { name: 'Light' }));
		expect(screen.getByTestId('theme').textContent).toBe('light:light');
		fireEvent.click(device);
		expect(localStorage.getItem('theme')).toBe('system');
		expect(screen.getByTestId('theme').textContent).toBe('system:light');
	});

	it('restores saved preferences, synchronizes tabs, and keeps the desktop toggle working', () => {
		localStorage.setItem('theme', 'light');
		stopTheme();
		stopTheme = initializeTheme();
		render(
			<>
				<ThemeSelector />
				<ThemeToggle />
				<ThemeStatus />
			</>
		);
		expect(screen.getByTestId('theme').textContent).toBe('light:light');
		fireEvent.click(screen.getByRole('button'));
		expect(screen.getByTestId('theme').textContent).toBe('dark:dark');
		expect(localStorage.getItem('theme')).toBe('dark');

		act(() => {
			localStorage.setItem('theme', 'system');
			window.dispatchEvent(new StorageEvent('storage', { key: 'theme' }));
		});
		expect(screen.getByTestId('theme').textContent).toBe('system:dark');
		expect(
			(screen.getByRole('radio', { name: 'Device' }) as HTMLInputElement)
				.checked
		).toBe(true);
	});
});
