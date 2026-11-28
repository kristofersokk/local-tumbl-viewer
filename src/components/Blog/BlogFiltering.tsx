import classNames from 'classnames';
import { Popover, Switch } from 'radix-ui';
import { Fragment, useMemo, useState } from 'react';

import IconButton from 'Components/IconButton';
import TextInput from 'Components/TextInput';
import Tooltip from 'Components/Tooltip';
import Counter from 'Components/utils/Counter';
import { BlogFiltering as BlogFilteringType } from 'Hooks/useBlogViewSettings';
import { CombinedBlogPost, ProcessedBlogPost } from 'Types/blog';
import { countAllTags } from 'Utils/blogUtils';

interface BlogFilteringProps {
	filteredPosts: CombinedBlogPost[] | undefined;
	allPostsCount: number | undefined;
	filter: BlogFilteringType;
	inline?: boolean;
}

const BlogFiltering = ({
	filteredPosts = [],
	allPostsCount,
	inline = false,
	filter: {
		tagsForFilter,
		removeTagFilter,
		addTagFilter,
		blogPostTypes,
		setBlogPostType,
		fuzzySearchString,
		setFuzzySearchString,
	},
}: BlogFilteringProps) => {
	const filterCount = tagsForFilter.length;

	const countedRemainingTags = useMemo(
		() => countAllTags(filteredPosts),
		[filteredPosts]
	);
	// sort descendingly by count, map to tags
	const notUsedTags = useMemo(
		() =>
			countedRemainingTags
				.filter(({ tag }) => !tagsForFilter.includes(tag))
				.toSorted((a, b) => b.count - a.count)
				.map(tag => tag.tag),
		[countedRemainingTags, tagsForFilter]
	);

	const [open, setOpen] = useState(false);

	const content = (
		<div
			className={classNames(
				inline ? 'px-2 pt-2 pb-4' : 'bg-popover-background rounded-lg px-3 py-4'
			)}
		>
			<div className="flex justify-between">
				{!inline && <p className="mb-4 text-lg">Filtering</p>}
				<p className={classNames('text-text-tag text-sm', inline && 'mb-3')}>
					{filteredPosts.length} / {allPostsCount ?? 'unknown'}
					{inline && ' posts'}
				</p>
			</div>
			<TextInput
				type="text"
				aria-label="Search posts"
				placeholder="Search..."
				value={fuzzySearchString ?? ''}
				onChange={e => setFuzzySearchString(e.target.value)}
				className="mb-2 w-full min-w-0"
			/>
			<div className="flex min-w-0 items-center gap-2">
				{!countedRemainingTags.length && !tagsForFilter.length && (
					<p className="text-text-tag text-sm">No tags</p>
				)}
				{(!!countedRemainingTags.length || !!tagsForFilter.length) && (
					<div className="flex min-w-0 flex-col items-start gap-4">
						<div className="flex min-w-0 items-start gap-2">
							<span className="text-text-tag mt-1 text-sm">Tags: </span>
							<div className="flex min-w-0 flex-wrap gap-2">
								{tagsForFilter.map(tag => (
									<span
										key={tag}
										className="bg-control-bg flex max-w-full items-center gap-0.5 rounded-full px-2 py-1"
									>
										<p className="min-w-0 text-sm break-all">#{tag}</p>
										{
											<button
												aria-label={`Remove ${tag} filter`}
												// On hover, change background drop-shadow instead of text color
												className="text-text-highlight [&:hover]:bg-control-bg-strong size-4 cursor-pointer rounded-sm p-1 align-middle text-sm leading-0.5 transition-colors"
												onClick={() => removeTagFilter(tag)}
											>
												x
											</button>
										}
									</span>
								))}
							</div>
						</div>
						<div className="flex max-h-48 min-w-0 flex-wrap gap-2 overflow-y-auto">
							{notUsedTags.map(tag => (
								<button
									key={tag}
									className="bg-control-bg-subtle [&:hover]:bg-control-bg max-w-full cursor-pointer rounded-full px-2 py-1 break-all transition-colors"
									onClick={() => addTagFilter(tag)}
								>
									<p className="text-sm">#{tag}</p>
								</button>
							))}
						</div>
					</div>
				)}
			</div>
			<p className="my-2">Filter by type:</p>
			<div
				className={classNames(
					'grid gap-4',
					inline
						? 'grid-cols-[1fr_auto] items-center gap-y-3'
						: 'grid-cols-[auto_auto_auto_auto]'
				)}
			>
				{Object.entries(blogPostTypes).map(([type, isActive]) => (
					<Fragment key={type}>
						<span className="text-sm">{type}:</span>
						<div className="flex items-center gap-2">
							<Switch.Root
								className="SwitchRoot"
								aria-label={`Filter ${type} posts`}
								checked={isActive}
								onCheckedChange={value =>
									setBlogPostType(type as ProcessedBlogPost['type'], value)
								}
							>
								<Switch.Thumb className="SwitchThumb" />
							</Switch.Root>
						</div>
					</Fragment>
				))}
			</div>
		</div>
	);

	if (inline) {
		return content;
	}

	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<Tooltip content={<p>Filtering</p>}>
				<Popover.Trigger asChild>
					<IconButton icon="filter" aria-label="Filtering" className="relative">
						<Counter count={filterCount || undefined} />
					</IconButton>
				</Popover.Trigger>
			</Tooltip>
			<Popover.Content
				align="end"
				sideOffset={5}
				className="z-popover shadow-popover-shadow/70 w-80 max-w-[90vw] shadow-2xl"
			>
				{content}
			</Popover.Content>
		</Popover.Root>
	);
};

export default BlogFiltering;
