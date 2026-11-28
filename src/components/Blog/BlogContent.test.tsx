import { render, screen } from '@testing-library/react';
import { BlogDeferredParams } from 'Hooks/useBlogViewSettings';
import { BlogEntry } from 'Types/blog';
import { describe, expect, it, vi } from 'vite-plus/test';

import BlogContent from './BlogContent';

const virtualizers = vi.hoisted(() =>
	vi.fn((_options: { paddingStart: number }) => ({
		getTotalSize: () => 0,
		getVirtualItems: () => [],
	}))
);

vi.mock('@tanstack/react-virtual', () => ({ useVirtualizer: virtualizers }));
vi.mock('Hooks/api/useRootFolders', () => ({
	default: () => ({ data: [], isFetching: false }),
}));
vi.mock('Hooks/api/useBlogFiles', () => ({
	default: () => ({ data: [], isFetching: false }),
}));
vi.mock('Hooks/api/useBlogPosts', () => ({
	default: () => ({
		foundBlogPostsFiles: ['posts.json'],
		erroredFileNames: ['broken.json'],
		query: { data: [{}], isFetching: false },
	}),
}));
vi.mock('Hooks/useRemToPixels', () => ({ default: () => 16 }));

const blog = {
	metadata: { Name: 'test' },
} as BlogEntry;

const params: BlogDeferredParams = {
	layoutMode: 'list',
	columnWidthRem: 24,
	collapsedHeightPercent: 50,
	showDate: true,
	showPostLink: true,
	showRebloggedInfo: true,
	showTags: true,
	fallbackToOnlineMedia: false,
	debugMode: false,
};

describe('blog empty states', () => {
	it('explains empty post and media results without hiding file errors', () => {
		const props = {
			blog,
			sortedFilteredPosts: [],
			sortedMedia: [],
			managedPostsComputation: {
				isLoading: false,
				isError: false,
				data: [],
			},
			addTagFilter: vi.fn(),
			zoomInToPost: vi.fn(),
			zoomInToMedia: vi.fn(),
			zoomedInMediaName: undefined,
			transitioningMediaName: undefined,
			blogKey: 0,
		};
		const { rerender } = render(<BlogContent {...props} params={params} />);
		expect(screen.getByText('No posts to display')).toBeDefined();
		expect(screen.getByText('Failed to load: broken.json')).toBeDefined();

		rerender(
			<BlogContent {...props} params={{ ...params, layoutMode: 'media' }} />
		);
		expect(screen.getByText('No media to display')).toBeDefined();
		expect(screen.getByText('Failed to load: broken.json')).toBeDefined();
	});

	it('keeps post and media content below the mobile header', () => {
		vi.stubGlobal('innerWidth', 375);
		try {
			virtualizers.mockClear();
			render(
				<BlogContent
					blog={blog}
					sortedFilteredPosts={[]}
					sortedMedia={[]}
					managedPostsComputation={{
						isLoading: false,
						isError: false,
						data: [],
					}}
					addTagFilter={vi.fn()}
					params={params}
					zoomInToPost={vi.fn()}
					zoomInToMedia={vi.fn()}
					zoomedInMediaName={undefined}
					transitioningMediaName={undefined}
					blogKey={0}
				/>
			);
			expect(window.innerWidth).toBe(375);
			expect(virtualizers).toHaveBeenCalledTimes(2);
			for (const [options] of virtualizers.mock.calls) {
				expect(options.paddingStart).toBeGreaterThanOrEqual(64);
			}
		} finally {
			vi.unstubAllGlobals();
		}
	});
});
