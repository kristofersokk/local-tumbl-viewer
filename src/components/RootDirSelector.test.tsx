import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import InitializationContext from 'Contexts/InitializationContext';
import RootDirSelector from './RootDirSelector';

const serviceWorker = vi.hoisted(() => ({
	needRefresh: false,
	update: vi.fn(),
}));

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => vi.fn() }));
vi.mock('virtual:pwa-register/react', () => ({
	useRegisterSW: () => ({
		needRefresh: [serviceWorker.needRefresh],
		updateServiceWorker: serviceWorker.update,
	}),
}));

describe('directory initialization screen', () => {
	it('shows no theme controls and retains the update action', () => {
		serviceWorker.needRefresh = false;
		const { rerender } = render(<RootDirSelector />);
		expect(screen.queryByRole('group', { name: 'Theme' })).toBeNull();
		expect(screen.getAllByRole('button')).toHaveLength(2);
		expect(screen.getByRole('button', { name: 'Initialize' })).toBeDefined();

		serviceWorker.needRefresh = true;
		rerender(<RootDirSelector />);
		expect(screen.getAllByRole('button')).toHaveLength(3);
		fireEvent.click(screen.getByRole('button', { name: 'Update available' }));
		expect(serviceWorker.update).toHaveBeenCalledWith(true);
	});

	it('starts directory selection without requiring view transition support', () => {
		const initialize = vi.fn();
		render(
			<InitializationContext.Provider
				value={{
					initialized: false,
					rootDirState: { state: 'noRootDir' },
					initializeRootDirHandle: initialize,
				}}
			>
				<RootDirSelector />
			</InitializationContext.Provider>
		);
		fireEvent.click(screen.getByRole('button', { name: 'Initialize' }));
		expect(initialize).toHaveBeenCalledWith({ allowPrompt: true });
	});
});
