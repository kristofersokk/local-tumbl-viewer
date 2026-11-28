import ClickOutside from 'Components/ClickOutside';
import IconButton from 'Components/IconButton';
import useBlogFiles from 'Hooks/api/useBlogFiles';
import useRootFolders from 'Hooks/api/useRootFolders';
import { BlogDeferredParams } from 'Hooks/useBlogViewSettings';
import { BlogEntry, CombinedBlogPost } from 'Types/blog';
import { getBlogFolderName } from 'Utils/blogUtils';
import BlogPost from './BlogPost';

interface ZoomedInPostProps {
	zoomedInPost: CombinedBlogPost | undefined;
	blog: BlogEntry;
	sortedMedia: {
		name: string;
		type: 'video' | 'image';
		post: CombinedBlogPost;
	}[];
	addTagFilter: (tag: string) => void;
	params: BlogDeferredParams;
	zoomOut: () => void;
	zoomInToMedia?: (media: { name: string; type: 'image' | 'video' }) => void;
	blogKey: number;
}

const ZoomedInPost = ({
	zoomedInPost,
	blog,
	addTagFilter,
	params,
	zoomOut,
	zoomInToMedia,
	blogKey,
	sortedMedia,
}: ZoomedInPostProps) => {
	const { data: folders, isPending: isPendingRootFolders } = useRootFolders();
	const blogFolderName = getBlogFolderName(blog?.metadata);
	const blogFolderHandle = folders?.find(
		folder => folder.name === blogFolderName
	);
	const { data: blogFiles, isPending: isPendingBlogFiles } =
		useBlogFiles(blogFolderHandle);

	if (isPendingRootFolders || isPendingBlogFiles) {
		return null;
	}

	return (
		<>
			{zoomedInPost && (
				<div>
					<div className="z-zoomed-post fixed top-0 right-0 bottom-0 left-0 flex justify-center overflow-y-auto overscroll-none [&::-webkit-scrollbar]:hidden">
						<IconButton
							icon="close"
							iconProps={{ width: 32, height: 32 }}
							aria-label="Close post"
							onClick={zoomOut}
							className="bg-control-bg/50 hover:bg-control-bg/80 fixed top-[max(1rem,env(safe-area-inset-top))] right-4 z-10"
						/>
						<div className="min-h-[calc(100dvh+1px)]">
							<div className="h-fit pt-[calc(5rem+env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] md:pt-32 md:pb-16 lg:py-16">
								<div className="h-fit w-4xl max-w-[90vw]">
									<ClickOutside onClickOutside={zoomOut}>
										{ref => (
											<BlogPost
												Ref={ref}
												blog={blog}
												post={zoomedInPost}
												blogFiles={blogFiles!}
												sortedMedia={sortedMedia}
												addTagFilter={addTagFilter}
												params={params}
												blogKey={blogKey}
												zoomInToMedia={zoomInToMedia}
												forceUncollapsed
												zoomedIn
											/>
										)}
									</ClickOutside>
								</div>
							</div>
						</div>
					</div>
					<div className="z-zoomed-post-backdrop fixed top-0 right-0 bottom-0 left-0 backdrop-blur-xl backdrop-brightness-75" />
				</div>
			)}
		</>
	);
};

export default ZoomedInPost;
