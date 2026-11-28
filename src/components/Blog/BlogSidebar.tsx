import Icon from 'Components/Icon';
import MobileMenu, { MobileMenuRow } from 'Components/MobileMenu';
import ThemeSelector from 'Components/ThemeSelector';
import Counter from 'Components/utils/Counter';
import {
	BlogFiltering as BlogFilteringType,
	BlogParams,
	BlogSorting as BlogSortingType,
} from 'Hooks/useBlogViewSettings';
import { Tabs } from 'radix-ui';
import { CombinedBlogPost } from 'Types/blog';

import BlogFiltering from './BlogFiltering';
import BlogSettings from './BlogSettings';

interface BlogSidebarProps {
	filteredPosts: CombinedBlogPost[];
	allPostsCount: number | undefined;
	filter: BlogFilteringType;
	params: BlogParams;
	sorting: BlogSortingType;
	reloadBlog: () => void;
	appHasUpdate: boolean;
	updateApp: () => void;
}

const BlogSidebar = ({
	filteredPosts,
	allPostsCount,
	filter,
	params,
	sorting,
	reloadBlog,
	appHasUpdate,
	updateApp,
}: BlogSidebarProps) => (
	<MobileMenu>
		<div className="border-navbar-border flex flex-col gap-1 border-b pb-3">
			<ThemeSelector />
			{appHasUpdate && (
				<MobileMenuRow
					icon="download"
					label="Update available"
					className="fill-download-icon-fill [&:hover]:bg-download-icon-hover"
					onClick={updateApp}
				/>
			)}
			<MobileMenuRow icon="refresh" label="Refresh" onClick={reloadBlog} />
		</div>
		<Tabs.Root defaultValue="filters" className="pt-3">
			<Tabs.List
				aria-label="Sidebar controls"
				className="bg-control-bg-subtle border-navbar-border sticky top-0 z-10 flex gap-1 rounded-lg border p-1"
			>
				<Tabs.Trigger
					value="filters"
					className="hover:bg-control-bg data-[state=active]:bg-control-bg-strong data-[state=active]:text-text-highlight fill-text flex flex-1 items-center justify-center gap-2 rounded-md px-2 py-2 text-sm font-medium transition-colors"
				>
					<span className="relative">
						<Icon icon="filter" className="size-5" />
						<Counter count={filter.tagsForFilter.length || undefined} />
					</span>
					Filters
				</Tabs.Trigger>
				<Tabs.Trigger
					value="settings"
					className="hover:bg-control-bg data-[state=active]:bg-control-bg-strong data-[state=active]:text-text-highlight fill-text flex flex-1 items-center justify-center gap-2 rounded-md px-2 py-2 text-sm font-medium transition-colors"
				>
					<Icon icon="page-info" className="size-5" />
					Settings
				</Tabs.Trigger>
			</Tabs.List>
			<Tabs.Content value="filters">
				<BlogFiltering
					filteredPosts={filteredPosts}
					allPostsCount={allPostsCount}
					filter={filter}
					inline
				/>
			</Tabs.Content>
			<Tabs.Content value="settings">
				<BlogSettings params={params} sorting={sorting} inline />
			</Tabs.Content>
		</Tabs.Root>
	</MobileMenu>
);

export default BlogSidebar;
