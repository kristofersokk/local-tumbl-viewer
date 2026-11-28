import { fireEvent, render, screen, within } from '@testing-library/react';
import { ReactNode } from 'react';
import { BlogEntry, Platform } from 'Types/blog';
import { describe, expect, it, vi } from 'vite-plus/test';

import BlogSelector from './BlogSelector';

const navigate = vi.hoisted(() => vi.fn());
const invalidateQueries = vi.hoisted(() => vi.fn());

vi.mock('@tanstack/react-router', () => ({
	useNavigate: () => navigate,
	Link: ({
		to,
		children,
		search: _search,
		viewTransition: _viewTransition,
		...props
	}: {
		to: string;
		children: ReactNode;
		search?: { view?: string };
		viewTransition?: boolean;
		className?: string;
		'aria-current'?: 'page';
	}) => (
		<a href={to} {...props}>
			{children}
		</a>
	),
}));
vi.mock('@tanstack/react-query', () => ({
	useQueryClient: () => ({ invalidateQueries }),
}));
vi.mock('virtual:pwa-register/react', () => ({
	useRegisterSW: () => ({
		needRefresh: [false],
		updateServiceWorker: vi.fn(),
	}),
}));
vi.mock('./ThemeToggle', () => ({ default: () => null }));

const blog = (name: string, platform: Platform): BlogEntry => ({
	metadata: {
		Name: name,
		Title: `${name} title`,
		platform,
	} as BlogEntry['metadata'],
	fileEntries: {
		BlogType: 0,
		Location: '',
		Name: name,
		Updates: null,
		Version: '',
		Entries: [],
	},
});

describe('blog selection', () => {
	it('shows Blogs and Settings navigation without a sidebar', () => {
		render(<BlogSelector blogs={[blog('example', 'tumblr')]} />);
		const blogs = screen.getByRole('link', { name: 'Blogs' });
		expect(blogs.getAttribute('aria-current')).toBe('page');
		const mobileNavigation = blogs.parentElement!;
		const settings = within(mobileNavigation).getByRole('link', {
			name: 'Settings',
		});
		expect(settings.getAttribute('aria-current')).toBeNull();
		expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull();
		fireEvent.click(screen.getByRole('button', { name: 'Refresh blogs' }));
		expect(invalidateQueries).toHaveBeenCalledTimes(2);
	});

	it('offers supported blogs as buttons and disables unsupported blogs', () => {
		render(
			<BlogSelector
				blogs={[blog('z blog', 'tumblr'), blog('unsupported', 'instagram')]}
			/>
		);

		const supported = screen.getByRole('button', { name: /z blog/ });
		const unsupported = screen.getByRole('button', { name: /unsupported/ });
		expect((unsupported as HTMLButtonElement).disabled).toBe(true);
		fireEvent.click(supported);
		expect(navigate).toHaveBeenCalledWith({ to: 'z%20blog' });
	});
});
