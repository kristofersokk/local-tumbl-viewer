import {
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from '@testing-library/react';
import { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';

import InitializationContext from 'Contexts/InitializationContext';
import LibrarySettings from './LibrarySettings';

const mocks = vi.hoisted(() => ({
	navigate: vi.fn(),
	clear: vi.fn(),
	clearDirectory: vi.fn(),
	setTheme: vi.fn(),
	resetDirectory: vi.fn(async () => true),
}));

vi.mock('@tanstack/react-router', () => ({
	useNavigate: () => mocks.navigate,
	Link: ({
		to,
		search,
		viewTransition: _viewTransition,
		children,
		...props
	}: {
		to: string;
		search?: Record<string, string | undefined>;
		viewTransition?: boolean;
		children: ReactNode;
		className?: string;
		'aria-current'?: 'page';
	}) => {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(search ?? {})) {
			if (value) params.set(key, value);
		}
		return (
			<a href={`${to}${params.size ? `?${params}` : ''}`} {...props}>
				{children}
			</a>
		);
	},
}));
vi.mock('@tanstack/react-query', () => ({
	useQueryClient: () => ({
		clear: mocks.clear,
	}),
}));
vi.mock('Hooks/useTheme', () => ({
	default: () => ({
		theme: 'dark',
		preference: 'system',
		setThemePreference: mocks.setTheme,
	}),
}));
vi.mock('Utils/fileSystemUtils', () => ({
	resetRootDirectoryHandle: mocks.resetDirectory,
}));
vi.mock('virtual:pwa-register/react', () => ({
	useRegisterSW: () => ({
		needRefresh: [false],
		updateServiceWorker: vi.fn(),
	}),
}));

describe('library settings', () => {
	it('provides appearance, reset, and About controls', async () => {
		render(
			<InitializationContext.Provider
				value={{
					initialized: true,
					rootDirState: { state: 'start' },
					clearRootDirectoryHandle: mocks.clearDirectory,
				}}
			>
				<LibrarySettings />
			</InitializationContext.Provider>
		);
		const navigation = screen.getByRole('navigation', {
			name: 'Main navigation',
		});
		expect(
			within(navigation)
				.getByRole('link', { name: 'Settings' })
				.getAttribute('aria-current')
		).toBe('page');
		const theme = screen.getByRole('group', { name: 'Theme' });
		expect(
			(within(theme).getByRole('radio', { name: 'Device' }) as HTMLInputElement)
				.checked
		).toBe(true);
		fireEvent.click(within(theme).getByRole('radio', { name: 'Dark' }));
		expect(mocks.setTheme).toHaveBeenCalledWith('dark');
		fireEvent.click(within(theme).getByRole('radio', { name: 'Light' }));
		expect(mocks.setTheme).toHaveBeenCalledWith('light');
		expect(
			screen.getByRole('link', { name: 'About' }).getAttribute('href')
		).toBe('/about?from=settings');
		fireEvent.click(screen.getByRole('button', { name: 'Reset directory' }));
		await waitFor(() => expect(mocks.clearDirectory).toHaveBeenCalled());
		expect(mocks.navigate).toHaveBeenCalledWith({
			to: '/',
			search: { view: undefined },
			replace: true,
		});
	});
});
