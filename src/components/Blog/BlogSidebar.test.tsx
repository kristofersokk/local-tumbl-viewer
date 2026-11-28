import { fireEvent, render, screen, within } from '@testing-library/react';
import useBlogViewSettings from 'Hooks/useBlogViewSettings';
import { ProcessedBlogPost } from 'Types/blog';
import {
	afterEach,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from 'vite-plus/test';

import BlogFiltering from './BlogFiltering';
import BlogSettings from './BlogSettings';
import BlogSidebar from './BlogSidebar';

const availablePostTypes: ProcessedBlogPost['type'][] = ['photo', 'text'];

function SidebarHarness() {
	const { filter, params, sorting } = useBlogViewSettings({
		availablePostTypes,
	});

	return (
		<>
			<button onClick={() => filter.addTagFilter('selected')}>Add tag</button>
			<output data-testid="settings">
				{`${filter.fuzzySearchString ?? ''}:${params.layoutMode}:${params.showDate}`}
			</output>
			<BlogSidebar
				filteredPosts={[]}
				allPostsCount={10}
				filter={filter}
				params={params}
				sorting={sorting}
				reloadBlog={vi.fn()}
				appHasUpdate={false}
				updateApp={vi.fn()}
			/>
		</>
	);
}

function DesktopHarness() {
	const { filter, params, sorting } = useBlogViewSettings({
		availablePostTypes,
	});
	return (
		<>
			<BlogFiltering filter={filter} filteredPosts={[]} allPostsCount={10} />
			<BlogSettings params={params} sorting={sorting} />
		</>
	);
}

describe('blog sidebar', () => {
	beforeEach(() => {
		const values = new Map<string, string>();
		vi.stubGlobal('localStorage', {
			getItem: (key: string) => values.get(key) ?? null,
			setItem: (key: string, value: string) => values.set(key, value),
		});
		vi.stubGlobal(
			'ResizeObserver',
			class {
				observe() {}
				unobserve() {}
				disconnect() {}
			}
		);
	});

	afterEach(() => vi.unstubAllGlobals());

	it('keeps the selected theme when the sidebar is reopened', () => {
		render(<SidebarHarness />);
		fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
		fireEvent.click(screen.getByRole('radio', { name: 'Light' }));
		expect(document.documentElement.dataset.theme).toBe('light');
		fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
		fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
		expect(
			(screen.getByRole('radio', { name: 'Light' }) as HTMLInputElement).checked
		).toBe(true);
	});

	it('edits filters and settings inside the same drawer', () => {
		render(<SidebarHarness />);
		fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
		const drawer = screen.getByRole('dialog', { name: 'Menu' });
		const filters = within(drawer).getByRole('tab', { name: 'Filters' });
		const settings = within(drawer).getByRole('tab', { name: 'Settings' });
		expect(filters.getAttribute('aria-selected')).toBe('true');

		fireEvent.change(
			within(drawer).getByRole('textbox', { name: 'Search posts' }),
			{
				target: { value: 'cats' },
			}
		);
		fireEvent.mouseDown(settings, { button: 0 });
		expect(settings.getAttribute('aria-selected')).toBe('true');
		expect(filters.getAttribute('aria-selected')).toBe('false');
		expect(screen.getAllByRole('dialog')).toHaveLength(1);
		fireEvent.click(
			within(drawer).getByRole('button', { name: 'Photo library' })
		);
		fireEvent.click(within(drawer).getByRole('switch', { name: 'Show date' }));
		expect(screen.getByTestId('settings').textContent).toBe('cats:media:false');

		fireEvent.mouseDown(filters, { button: 0 });
		expect(
			(
				within(drawer).getByRole('textbox', {
					name: 'Search posts',
				}) as HTMLInputElement
			).value
		).toBe('cats');
		expect(screen.getAllByRole('dialog')).toHaveLength(1);
	});

	it('allows removing an active tag even when there are no matching posts', () => {
		render(<SidebarHarness />);
		fireEvent.click(screen.getByRole('button', { name: 'Add tag' }));
		fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
		const drawer = screen.getByRole('dialog', { name: 'Menu' });
		const filters = within(drawer).getByRole('tab', { name: /Filters/ });
		expect(within(filters).getByText('1').parentElement).toBe(filters);
		fireEvent.click(
			within(drawer).getByRole('button', { name: 'Remove selected filter' })
		);
		expect(within(filters).queryByText('1')).toBeNull();
		expect(
			within(drawer).queryByRole('button', { name: 'Remove selected filter' })
		).toBeNull();
	});

	it('keeps desktop filtering and settings popovers usable', () => {
		render(<DesktopHarness />);
		fireEvent.click(screen.getByRole('button', { name: 'Filtering' }));
		expect(screen.getByRole('textbox', { name: 'Search posts' })).toBeDefined();
		fireEvent.click(screen.getByRole('button', { name: 'Filtering' }));
		fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
		expect(screen.getByRole('switch', { name: 'Show date' })).toBeDefined();
	});
});
