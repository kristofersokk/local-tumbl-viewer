import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import { Route } from '../routes/_initializer/index';

const routeSearch = vi.hoisted(() => ({
	view: 'settings' as 'settings' | undefined,
}));

vi.mock('@tanstack/react-router', () => ({
	createFileRoute: () => (options: object) => ({
		options,
		useSearch: () => routeSearch,
	}),
}));
vi.mock('Hooks/api/useRootFolders', () => ({
	default: () => ({ data: [], isFetching: false }),
}));
vi.mock('Hooks/api/useBlogs', () => ({
	default: () => ({ data: [], isFetching: false, erroredFileNames: [] }),
}));
vi.mock('./LibrarySettings', () => ({
	default: () => <h1>Settings</h1>,
}));
vi.mock('./BlogSelector', () => ({
	default: () => <h1>Your blogs</h1>,
}));
vi.mock('./RootDirResetButton', () => ({
	default: () => <button>Reset</button>,
}));

describe('library view route', () => {
	it('shows settings even when the directory has no blogs', () => {
		const Index = Route.options.component!;
		render(<Index />);
		expect(screen.getByRole('heading', { name: 'Settings' })).toBeDefined();
	});
});
