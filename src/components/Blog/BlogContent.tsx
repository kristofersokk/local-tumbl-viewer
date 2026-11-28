import { useVirtualizer } from '@tanstack/react-virtual';
import { memo, useRef, useState } from 'react';
import { useTimeout } from 'usehooks-ts';

import Loader from 'Components/Loader';
import Center from 'Components/utils/Center';
import useBlogFiles from 'Hooks/api/useBlogFiles';
import useBlogPosts from 'Hooks/api/useBlogPosts';
import useRootFolders from 'Hooks/api/useRootFolders';
import { BlogDeferredParams } from 'Hooks/useBlogViewSettings';
import { ExpensiveComputationResult } from 'Hooks/useExpensiveComputation';
import useRemToPixels from 'Hooks/useRemToPixels';
import useWindowSize from 'Hooks/useWindowSize';
import {
	BlogEntry,
	CombinedBlogPost,
	ProcessedBlogPost,
	RawBlogPost,
} from 'Types/blog';
import { getBlogFolderName } from 'Utils/blogUtils';

import BlogPost from './BlogPost';
import BlogPostMediaItem from './BlogPostMediaItem';

interface BlogContentProps {
	blog: BlogEntry;
	sortedFilteredPosts: CombinedBlogPost[];
	sortedMedia: {
		name: string;
		type: 'image' | 'video';
		post: CombinedBlogPost;
	}[];
	managedPostsComputation: ExpensiveComputationResult<
		{
			stringified: string;
			raw: RawBlogPost;
			processed: ProcessedBlogPost;
		}[]
	>;
	addTagFilter: (tag: string) => void;
	params: BlogDeferredParams;
	zoomInToPost: (postId: string) => void;
	zoomInToMedia: (media: { name: string; type: 'image' | 'video' }) => void;
	zoomedInMediaName: string | undefined;
	transitioningMediaName: string | undefined;
	blogKey: number;
}

const BlogContent = ({
	blog,
	sortedFilteredPosts,
	sortedMedia,
	managedPostsComputation,
	addTagFilter,
	params,
	zoomInToPost,
	zoomInToMedia,
	zoomedInMediaName,
	transitioningMediaName,
	blogKey,
}: BlogContentProps) => {
	const remInPixels = useRemToPixels();
	const { width: viewportWidthInPixels, height: viewportHeightInPixels } =
		useWindowSize();
	const { collapsedHeightPercent, columnWidthRem } = params;

	const collapsedHeightRem = Math.floor(
		((collapsedHeightPercent / 100) * viewportHeightInPixels) / remInPixels
	);

	const lanes =
		params.layoutMode === 'list'
			? 1
			: Math.max(
					1,
					Math.floor(viewportWidthInPixels / remInPixels / columnWidthRem)
				);

	const postsGap = 16;
	const mediaGap = 8;

	const parentRef = useRef<HTMLDivElement>(null);
	const postVirtualizer = useVirtualizer({
		count: sortedFilteredPosts.length,
		getScrollElement: () => parentRef.current,
		estimateSize: () => (collapsedHeightRem + 5) * remInPixels,
		overscan: 20,
		lanes,
		gap: postsGap,
		paddingStart: viewportWidthInPixels < 768 ? 0 : 64,
	});

	const mediaVirtualizer = useVirtualizer({
		count: sortedMedia.length,
		getScrollElement: () => parentRef.current,
		estimateSize: () => columnWidthRem * remInPixels + mediaGap,
		overscan: 5,
		lanes,
		gap: mediaGap,
		paddingStart: viewportWidthInPixels < 768 ? 0 : 64,
	});

	const elementsRef = useRef<Map<string, Element | null>>(new Map());

	const { data: folders, isFetching: isFetchingRootFolders } = useRootFolders();
	const blogFolderName = getBlogFolderName(blog?.metadata);
	const blogFolderHandle = folders?.find(
		folder => folder.name === blogFolderName
	);
	const { data: blogFiles, isFetching: isFetchingBlogFiles } =
		useBlogFiles(blogFolderHandle);

	const {
		foundBlogPostsFiles,
		erroredFileNames,
		query: { data: blogPosts, isFetching: isFetchingBlogPosts },
	} = useBlogPosts(blog, blogFolderHandle, blogFiles);

	const { isLoading: isLoadingManagedPosts, progress: managedPostsProgress } =
		managedPostsComputation;

	const isFetching =
		isFetchingRootFolders ||
		isFetchingBlogFiles ||
		isFetchingBlogPosts ||
		isLoadingManagedPosts;

	const [showLoadingDescription, setShowLoadingDescription] = useState(false);

	useTimeout(() => {
		setShowLoadingDescription(true);
	}, 1000);

	if (isFetching || !blogFiles || !blogPosts) {
		return (
			<Center className="relative flex h-dvh flex-col gap-4">
				<Loader
					type="pacman"
					size={60}
					{...(showLoadingDescription
						? isFetchingRootFolders
							? { text: 'Loading root folders' }
							: isFetchingBlogFiles
								? { text: 'Loading blog files' }
								: isLoadingManagedPosts
									? {
											text: `Processing managed posts`,
											progress: managedPostsProgress,
										}
									: { text: 'Loading blog posts' }
						: undefined)}
				/>
			</Center>
		);
	}

	const error =
		!blog || !blogFiles
			? "Blog doesn't have a folder for files, try another"
			: !foundBlogPostsFiles.length
				? "Blog doesn't have any post files, try another"
				: !blogPosts?.length
					? "Blog doesn't have any posts, try another"
					: undefined;

	if (error) {
		return (
			<Center className="min-h-dvh flex-col gap-6 px-6 pb-20 text-center">
				<p>{error}</p>
			</Center>
		);
	}

	const loadErrors = erroredFileNames.length > 0 && (
		<div className="bg-counter text-counter-text z-sticky fixed top-2 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 text-center text-xs shadow-lg md:top-16">
			Failed to load: {erroredFileNames.join(', ')}
		</div>
	);

	if (
		(params.layoutMode === 'media' && sortedMedia.length === 0) ||
		(params.layoutMode !== 'media' && sortedFilteredPosts.length === 0)
	) {
		return (
			<Center className="min-h-dvh flex-col gap-3 px-6 pb-20 text-center">
				{loadErrors}
				<h2 className="text-text-highlight text-xl font-semibold">
					{params.layoutMode === 'media'
						? 'No media to display'
						: 'No posts to display'}
				</h2>
				<p>Try changing your filters or refreshing the blog.</p>
			</Center>
		);
	}

	const virtualizer =
		params.layoutMode === 'media' ? mediaVirtualizer : postVirtualizer;

	return (
		<div className="flex h-dvh w-full justify-center">
			{loadErrors}
			<div
				ref={parentRef}
				className="h-full max-w-full overflow-auto px-0 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-8 md:py-8 lg:px-12"
				style={{
					width:
						params.layoutMode === 'list' &&
						screen.orientation?.type.includes('landscape')
							? columnWidthRem * remInPixels
							: '100%',
				}}
			>
				<div
					style={{
						height: `${virtualizer.getTotalSize()}px`,
						width: '100%',
						position: 'relative',
					}}
				>
					{params.layoutMode !== 'media' &&
						postVirtualizer.getVirtualItems().map(virtualRow => {
							const post = sortedFilteredPosts[virtualRow.index];
							const postId =
								post.processed.id ?? `post-index-${virtualRow.index}`;
							return (
								<div
									key={postId}
									ref={el => {
										elementsRef.current.set(postId, el);
									}}
									data-index={virtualRow.index}
									className="absolute top-0 will-change-transform"
									style={{
										left: `calc(${virtualRow.lane} * (100% + ${postsGap}px) / ${lanes})`,
										width: `calc((100% + ${postsGap}px) / ${lanes} - ${postsGap}px)`,
										transform: `translateY(${virtualRow.start}px)`,
									}}
								>
									<BlogPost
										key={postId}
										blog={blog}
										post={post}
										blogFiles={blogFiles}
										sortedMedia={sortedMedia}
										addTagFilter={addTagFilter}
										params={params}
										zoomInToPost={zoomInToPost}
										zoomInToMedia={zoomInToMedia}
										blogKey={blogKey}
										onLoad={() => {
											setTimeout(() => {
												postVirtualizer.measureElement(
													elementsRef.current.get(postId) ?? null
												);
											}, 100);
										}}
									/>
								</div>
							);
						})}
					{params.layoutMode === 'media' &&
						mediaVirtualizer.getVirtualItems().map(virtualRow => {
							const media = sortedMedia[virtualRow.index];
							const mediaKey = `${media.post.processed.id ?? virtualRow.index}-${media.name}`;
							return (
								<div
									key={mediaKey}
									ref={el => {
										elementsRef.current.set(mediaKey, el);
									}}
									data-index={virtualRow.index}
									className="absolute top-0 will-change-transform"
									style={{
										left: `calc(${virtualRow.lane} * (100% + ${mediaGap}px) / ${lanes})`,
										width: `calc((100% + ${mediaGap}px) / ${lanes} - ${mediaGap}px)`,
										transform: `translateY(${virtualRow.start}px)`,
									}}
								>
									<BlogPostMediaItem
										key={mediaKey}
										blog={blog}
										blogFiles={blogFiles}
										sortedMedia={sortedMedia}
										media={media}
										params={params}
										zoomInToMedia={zoomInToMedia}
										isZoomedIn={zoomedInMediaName === media.name}
										isTransitioning={transitioningMediaName === media.name}
										onLoad={() => {
											const el = elementsRef.current.get(mediaKey);
											if (el) {
												mediaVirtualizer.measureElement(el);
											}
										}}
									/>
								</div>
							);
						})}
				</div>
			</div>
		</div>
	);
};

export default memo(BlogContent, (prevProps, nextProps) => {
	return (
		prevProps.params === nextProps.params &&
		prevProps.blogKey === nextProps.blogKey &&
		prevProps.sortedFilteredPosts === nextProps.sortedFilteredPosts &&
		prevProps.sortedMedia === nextProps.sortedMedia &&
		prevProps.zoomedInMediaName === nextProps.zoomedInMediaName &&
		prevProps.transitioningMediaName === nextProps.transitioningMediaName &&
		prevProps.managedPostsComputation === nextProps.managedPostsComputation
	);
});
