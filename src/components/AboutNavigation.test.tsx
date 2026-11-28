import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import { Route } from '../routes/about';

const navigate = vi.hoisted(() => vi.fn());
const search = vi.hoisted(() => ({
	from: undefined as 'settings' | undefined,
}));

vi.mock('@tanstack/react-router', () => ({
	createFileRoute: () => (options: object) => ({
		options,
		useSearch: () => search,
	}),
	useNavigate: () => navigate,
}));

describe('About mobile navigation', () => {
	it('returns to settings when opened from settings', () => {
		search.from = 'settings';
		const About = Route.options.component!;
		render(<About />);
		fireEvent.click(screen.getByRole('button', { name: 'Back' }));
		expect(navigate).toHaveBeenCalledWith({
			to: '/',
			search: { view: 'settings' },
		});
		expect(screen.queryByRole('link', { name: 'Blogs' })).toBeNull();
	});

	it('returns to blogs when opened directly', () => {
		search.from = undefined;
		const About = Route.options.component!;
		render(<About />);
		fireEvent.click(screen.getByRole('button', { name: 'Back' }));
		expect(navigate).toHaveBeenCalledWith({
			to: '/',
			search: { view: undefined },
		});
	});
});
