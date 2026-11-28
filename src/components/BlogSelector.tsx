import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import classNames from 'classnames';
import { useMemo } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

import { QUERY_KEYS } from 'Constants/queryKeys';
import { BlogEntry, Platform } from 'Types/blog';
import { withViewTransition } from 'Utils/viewTransitionUtils';

import PlatformLogo from './Blog/PlatformLogo';
import HeaderPill from './HeaderPill';
import IconButton from './IconButton';
import MobileLibraryNavigation from './MobileLibraryNavigation';
import RootDirResetButton from './RootDirResetButton';
import ThemeToggle from './ThemeToggle';
import Tooltip from './Tooltip';

interface BlogSelectorProps {
	blogs: BlogEntry[];
}

const BlogSelector = ({ blogs }: BlogSelectorProps) => {
	const queryClient = useQueryClient();
	const navigate = useNavigate({ from: '/' });

	const sortedBlogs = useMemo(() => {
		return [...blogs].sort(
			(a, b) =>
				a.metadata.platform.localeCompare(b.metadata.platform) ||
				a.metadata.Name.localeCompare(b.metadata.Name)
		);
	}, [blogs]);

	const navigateToAbout = () => {
		withViewTransition(() => {
			void navigate({ to: '/about' });
		});
	};

	const selectBlog = (blogName: string) => {
		withViewTransition(() => {
			void navigate({ to: encodeURIComponent(blogName) });
		});
	};

	const refreshBlogs = () => {
		void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ROOT_FOLDERS] });
		void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.BLOGS] });
	};

	const {
		needRefresh: [appHasUpdate],
		updateServiceWorker,
	} = useRegisterSW();

	return (
		<div className="h-dvh w-full">
			<nav className="AppBar" aria-label="Main navigation">
				<HeaderPill side="left" className="hidden gap-3 md:flex">
					<h3 className="text-text-highlight text-xl">TumblViewer</h3>
					<button
						className="bg-action-button-bg [&:hover]:bg-action-button-hover-bg cursor-pointer rounded-2xl px-4 py-2 transition-colors"
						onClick={navigateToAbout}
					>
						About
					</button>
				</HeaderPill>
				<MobileLibraryNavigation active="blogs" />
				<HeaderPill side="right" className="hidden md:flex">
					<div className="flex items-center md:gap-2">
						<ThemeToggle />
						{appHasUpdate && (
							<Tooltip content="Update available">
								<IconButton
									icon="download"
									aria-label="Update available"
									className="fill-download-icon-fill [&:hover]:bg-download-icon-hover"
									onClick={() => updateServiceWorker(true)}
								/>
							</Tooltip>
						)}
						<Tooltip content="Refresh">
							<IconButton icon="refresh" onClick={refreshBlogs} />
						</Tooltip>
						<RootDirResetButton className="bg-action-button-bg [&:hover]:bg-action-button-hover-bg" />
					</div>
				</HeaderPill>
			</nav>
			<main className="h-dvh overflow-y-auto px-4 pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pt-24 md:pb-8">
				<div className="mx-auto w-full max-w-xl">
					<div className="flex items-center justify-between gap-4">
						<h1 className="text-text-highlight text-2xl font-semibold">
							Your blogs
						</h1>
						<IconButton
							icon="refresh"
							aria-label="Refresh blogs"
							className="md:hidden"
							onClick={refreshBlogs}
						/>
					</div>
					<p className="mt-1 mb-5 text-sm">
						Select a blog to browse its archive.
					</p>
					<div className="flex flex-col gap-2">
						{sortedBlogs.map(blog => {
							const isSupported = (
								['tumblr', 'bluesky', 'twitter'] satisfies Platform[]
							).includes(blog.metadata.platform);
							return (
								<button
									type="button"
									className={classNames(
										'border-navbar-border bg-navbar flex min-h-18 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors enabled:cursor-pointer enabled:hover:bg-action-button-hover-bg',
										{
											'cursor-not-allowed opacity-50': !isSupported,
										}
									)}
									disabled={!isSupported}
									onClick={() => selectBlog(blog.metadata.Name)}
									key={blog.metadata.Name}
								>
									<PlatformLogo platform={blog.metadata.platform} />
									<div className="min-w-0 flex-1 text-sm">
										<p className="text-text-highlight truncate font-medium">
											{blog.metadata.Name}
										</p>
										<p className="truncate">{blog.metadata.Title}</p>
									</div>
									{!isSupported && (
										<p className="text-danger shrink-0 text-xs">
											Not supported
										</p>
									)}
								</button>
							);
						})}
					</div>
				</div>
			</main>
		</div>
	);
};

export default BlogSelector;
