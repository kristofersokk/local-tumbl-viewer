import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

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
		const buttons = screen.getAllByRole('button');
		expect(buttons).toHaveLength(3);
		fireEvent.click(buttons[1]);
		expect(serviceWorker.update).toHaveBeenCalledWith(true);
	});
});
