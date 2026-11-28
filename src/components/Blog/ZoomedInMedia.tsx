import classNames from 'classnames';
import IconButton from 'Components/IconButton';
import {
	TouchEvent,
	TransitionEvent,
	useEffect,
	useRef,
	useState,
} from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { getMediaViewTransitionName } from 'Utils/viewTransitionUtils';

type MediaItem = { name: string; type: 'image' | 'video' };

const SWIPE_ANIMATION_MS = 200;
const SWIPE_GAP_PX = 16;

interface ZoomedInMediaProps {
	media: (MediaItem & { url: string }) | null;
	previousMedia?: MediaItem;
	nextMedia?: MediaItem;
	currentIndex?: number;
	total?: number;
	transformMediaUrl: (inputUrls: string | string[]) => Promise<{
		original: string;
		transformed: string;
		localFileNames?: string[];
	}>;
	selectMedia: (
		media: MediaItem,
		options?: { skipTransition?: boolean }
	) => void;
	previewTransitionMediaName?: string;
	outgoingTransitionMedia?: MediaItem & { url: string };
	dismissFromBackground: () => void;
	zoomOut: () => void;
}

const ZoomedInMedia = ({
	media,
	previousMedia,
	nextMedia,
	currentIndex,
	total,
	transformMediaUrl,
	selectMedia,
	previewTransitionMediaName,
	outgoingTransitionMedia,
	dismissFromBackground,
	zoomOut,
}: ZoomedInMediaProps) => {
	const imageRef = useRef<HTMLImageElement>(null);
	const videoRef = useRef<HTMLVideoElement>(null);
	const touchStartRef = useRef<{
		x: number;
		y: number;
		startedOutside: boolean;
		canDrag: boolean;
		axis: 'x' | 'y' | null;
	} | null>(null);
	const pendingSwipeRef = useRef<{ media: MediaItem; timer: number } | null>(
		null
	);
	const swipeCommittedRef = useRef(false);
	const [isImageZoomed, setIsImageZoomed] = useState(false);
	const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
	const [isDragging, setIsDragging] = useState(false);
	const [swipePreviewDirection, setSwipePreviewDirection] = useState<
		'previous' | 'next' | null
	>(null);
	const [adjacentUrls, setAdjacentUrls] = useState<{
		previous?: { name: string; url: string };
		next?: { name: string; url: string };
	}>({});

	useEffect(
		() => () => {
			if (pendingSwipeRef.current) {
				window.clearTimeout(pendingSwipeRef.current.timer);
			}
		},
		[]
	);

	useEffect(() => {
		if (!media) {
			return;
		}

		const handleKeyDown = (event: KeyboardEvent) => {
			switch (event.key) {
				case 'Escape':
					zoomOut();
					break;
				case 'ArrowLeft':
					if (!isImageZoomed && previousMedia) {
						event.preventDefault();
						selectMedia(previousMedia);
					}
					break;
				case 'ArrowRight':
					if (!isImageZoomed && nextMedia) {
						event.preventDefault();
						selectMedia(nextMedia);
					}
					break;
			}
		};

		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [isImageZoomed, media, nextMedia, previousMedia, selectMedia, zoomOut]);

	useEffect(() => {
		let cancelled = false;
		const resolveMedia = async (adjacentMedia: MediaItem | undefined) => {
			if (!adjacentMedia) {
				return undefined;
			}

			const { transformed, original } = await transformMediaUrl(
				adjacentMedia.name
			);
			return { name: adjacentMedia.name, url: transformed || original };
		};

		for (const [direction, adjacentMedia] of [
			['previous', previousMedia],
			['next', nextMedia],
		] as const) {
			void resolveMedia(adjacentMedia)
				.then(resolved => {
					if (!cancelled) {
						setAdjacentUrls(current => ({ ...current, [direction]: resolved }));
					}
				})
				.catch((error: unknown) => {
					console.error('Error transforming adjacent media urls:', error);
				});
		}
		return () => {
			cancelled = true;
		};
	}, [nextMedia, previousMedia, transformMediaUrl]);
	if (!media) {
		return null;
	}

	const getRenderedImageRect = () => {
		const image = imageRef.current;
		const bounds = image?.getBoundingClientRect();
		if (!image || !bounds) {
			return undefined;
		}

		const scale = Math.min(
			bounds.width / image.naturalWidth,
			bounds.height / image.naturalHeight
		);
		const renderedWidth = image.naturalWidth * scale;
		const renderedHeight = image.naturalHeight * scale;
		const left = bounds.left + (bounds.width - renderedWidth) / 2;
		const top = bounds.top + (bounds.height - renderedHeight) / 2;
		return {
			left,
			top,
			right: left + renderedWidth,
			bottom: top + renderedHeight,
		};
	};
	const isOutsideImage = (clientX: number, clientY: number) => {
		const rect = getRenderedImageRect();
		if (!rect) {
			return true;
		}

		return (
			clientX < rect.left ||
			clientX > rect.right ||
			clientY < rect.top ||
			clientY > rect.bottom
		);
	};
	const isWithinImageHeight = (clientY: number) => {
		const rect = getRenderedImageRect();
		return !!rect && clientY >= rect.top && clientY <= rect.bottom;
	};
	// unlike the image, the video element's box already tightly fits its rendered size
	const isOutsideVideo = (clientX: number, clientY: number) => {
		const bounds = videoRef.current?.getBoundingClientRect();
		if (!bounds) {
			return true;
		}

		return (
			clientX < bounds.left ||
			clientX > bounds.right ||
			clientY < bounds.top ||
			clientY > bounds.bottom
		);
	};
	const isWithinVideoHeight = (clientY: number) => {
		const bounds = videoRef.current?.getBoundingClientRect();
		return !!bounds && clientY >= bounds.top && clientY <= bounds.bottom;
	};
	const previous = adjacentUrls.previous;
	const next = adjacentUrls.next;
	const previousUrl =
		previous?.name === previousMedia?.name
			? previous?.url
			: outgoingTransitionMedia?.name === previousMedia?.name
				? outgoingTransitionMedia?.url
				: undefined;
	const nextUrl =
		next?.name === nextMedia?.name
			? next?.url
			: outgoingTransitionMedia?.name === nextMedia?.name
				? outgoingTransitionMedia?.url
				: undefined;
	const isMediaSwitching = Boolean(
		previewTransitionMediaName || outgoingTransitionMedia
	);
	const previousViewTransitionName =
		!isMediaSwitching && previewTransitionMediaName === previousMedia?.name
			? getMediaViewTransitionName(previousMedia?.name ?? '')
			: undefined;
	const nextViewTransitionName =
		!isMediaSwitching && previewTransitionMediaName === nextMedia?.name
			? getMediaViewTransitionName(nextMedia?.name ?? '')
			: undefined;
	const cancelTouch = () => {
		touchStartRef.current = null;
		setIsDragging(false);
		setDragOffset({ x: 0, y: 0 });
	};
	const handleTouchStart = (event: TouchEvent) => {
		if (swipeCommittedRef.current) {
			return;
		}
		const touch = event.touches[0];
		if (!touch || event.touches.length !== 1) {
			cancelTouch();
			return;
		}
		touchStartRef.current = {
			x: touch.clientX,
			y: touch.clientY,
			startedOutside:
				media.type === 'image'
					? isOutsideImage(touch.clientX, touch.clientY)
					: isOutsideVideo(touch.clientX, touch.clientY),
			canDrag:
				media.type === 'image'
					? isWithinImageHeight(touch.clientY)
					: isWithinVideoHeight(touch.clientY),
			axis: null,
		};
	};
	const handleTouchMove = (event: TouchEvent) => {
		const start = touchStartRef.current;
		const touch = event.touches[0];
		if (event.touches.length !== 1) {
			cancelTouch();
			return;
		}
		if (!touch || !start?.canDrag || isImageZoomed) {
			return;
		}
		const x = touch.clientX - start.x;
		const y = touch.clientY - start.y;
		if (!start.axis) {
			if (Math.max(Math.abs(x), Math.abs(y)) < 8) {
				return;
			}
			start.axis = Math.abs(x) >= Math.abs(y) ? 'x' : 'y';
		}
		setIsDragging(true);
		setDragOffset(start.axis === 'x' ? { x, y: 0 } : { x: 0, y });
		if (start.axis === 'x' && x !== 0) {
			setSwipePreviewDirection(x > 0 ? 'previous' : 'next');
		}
	};
	const handleTouchEnd = (event: TouchEvent) => {
		const start = touchStartRef.current;
		const touch = event.changedTouches[0];
		if (!start || !touch || event.touches.length > 0) {
			cancelTouch();
			return;
		}
		const x = touch.clientX - start.x;
		const y = touch.clientY - start.y;
		const axis = start.axis ?? (Math.abs(x) >= Math.abs(y) ? 'x' : 'y');
		if (
			!isImageZoomed &&
			start.canDrag &&
			Math.abs(axis === 'x' ? x : y) >= 56
		) {
			event.preventDefault();
			if (axis === 'y') {
				cancelTouch();
				zoomOut();
			} else {
				const target = x < 0 ? nextMedia : previousMedia;
				if (target) {
					touchStartRef.current = null;
					swipeCommittedRef.current = true;
					setIsDragging(false);
					setSwipePreviewDirection(x < 0 ? 'next' : 'previous');
					setDragOffset({
						x: (x < 0 ? -1 : 1) * (window.innerWidth + SWIPE_GAP_PX),
						y: 0,
					});
					// A full-distance drag may leave no transition to emit transitionend.
					pendingSwipeRef.current = {
						media: target,
						timer: window.setTimeout(completeSwipe, SWIPE_ANIMATION_MS + 50),
					};
				} else {
					cancelTouch();
				}
			}
		} else {
			cancelTouch();
			if (start.startedOutside) {
				dismissFromBackground();
			}
		}
	};
	const dragStyle = {
		transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
		transition: isDragging
			? 'none'
			: `transform ${SWIPE_ANIMATION_MS}ms ease-out`,
	};
	const swipePreview =
		swipePreviewDirection === 'previous' && previousUrl
			? { media: previousMedia, url: previousUrl }
			: swipePreviewDirection === 'next' && nextUrl
				? { media: nextMedia, url: nextUrl }
				: undefined;
	const completeSwipe = () => {
		const pending = pendingSwipeRef.current;
		if (pending) {
			window.clearTimeout(pending.timer);
			pendingSwipeRef.current = null;
			selectMedia(pending.media, { skipTransition: true });
		}
	};
	const finishDragAnimation = (event: TransitionEvent) => {
		if (!isDragging && event.propertyName === 'transform') {
			if (pendingSwipeRef.current) {
				completeSwipe();
			} else if (!swipeCommittedRef.current) {
				setSwipePreviewDirection(null);
			}
		}
	};
	return (
		<>
			<div
				className="z-zoomed-media fixed inset-0 select-none"
				// prevent clicks inside the zoomed media overlay from bubbling to the
				// zoomed post's click-outside listener and closing the post instead
				onMouseDown={event => event.stopPropagation()}
				onTouchStart={event => event.stopPropagation()}
			>
				<IconButton
					icon="close"
					iconProps={{ width: 32, height: 32 }}
					aria-label="Close media"
					onClick={zoomOut}
					className={classNames(
						'bg-control-bg/50 hover:bg-control-bg/80 absolute top-4 right-4',
						{
							'z-0': isImageZoomed,
							'z-10': !isImageZoomed,
						}
					)}
				/>
				{swipePreview && (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
						style={{
							transform:
								swipePreviewDirection === 'previous'
									? `translate3d(calc(-100vw - ${SWIPE_GAP_PX}px + ${dragOffset.x}px), 0, 0)`
									: `translate3d(calc(100vw + ${SWIPE_GAP_PX}px - ${-dragOffset.x}px), 0, 0)`,
							transition: dragStyle.transition,
						}}
					>
						{swipePreview.media?.type === 'image' ? (
							<img
								src={swipePreview.url}
								alt=""
								draggable={false}
								className="h-full max-h-[calc(100dvh-10rem)] w-full max-w-[100vw] object-contain sm:max-w-[calc(100vw-26rem)]"
							/>
						) : (
							<video
								src={swipePreview.url}
								className="h-full max-h-[calc(100dvh-10rem)] w-full max-w-[100vw] object-contain sm:max-w-[calc(100vw-26rem)]"
								muted
								playsInline
								preload="metadata"
							/>
						)}
					</div>
				)}
				{media.type === 'image' ? (
					<TransformWrapper
						key={media.name}
						minScale={1}
						maxScale={8}
						centerOnInit
						doubleClick={{ mode: 'toggle', step: 2 }}
						panning={{ disabled: !isImageZoomed }}
						pinch={{ allowPanning: isImageZoomed }}
						onTransform={(_, state) => {
							setIsImageZoomed(currentValue => {
								const nextValue = state.scale > 1.01;
								return currentValue === nextValue ? currentValue : nextValue;
							});
						}}
					>
						<TransformComponent
							wrapperClass="!relative z-[1] !h-full !w-full touch-none"
							contentClass="!flex !h-full !w-full items-center justify-center"
							wrapperProps={{
								onMouseDown: event => {
									if (isOutsideImage(event.clientX, event.clientY)) {
										event.preventDefault();
										event.stopPropagation();
										dismissFromBackground();
									}
								},
								onTouchStart: handleTouchStart,
								onTouchMove: handleTouchMove,
								onTouchEnd: handleTouchEnd,
								onTouchCancel: cancelTouch,
							}}
						>
							<img
								ref={imageRef}
								src={media.url}
								alt=""
								draggable={false}
								className="h-full max-h-[calc(100dvh-10rem)] w-full max-w-[100vw] object-contain sm:max-w-[calc(100vw-26rem)]"
								style={{
									...dragStyle,
									viewTransitionName: isMediaSwitching
										? 'none'
										: getMediaViewTransitionName(media.name),
								}}
								onTransitionEnd={finishDragAnimation}
							/>
						</TransformComponent>
					</TransformWrapper>
				) : (
					<div
						className="relative z-[1] flex h-full w-full touch-none items-center justify-center"
						onMouseDown={event => {
							if (isOutsideVideo(event.clientX, event.clientY)) {
								event.preventDefault();
								event.stopPropagation();
								dismissFromBackground();
							}
						}}
						onTouchStart={handleTouchStart}
						onTouchMove={handleTouchMove}
						onTouchEnd={handleTouchEnd}
						onTouchCancel={cancelTouch}
					>
						<video
							ref={videoRef}
							src={media.url}
							className="h-full max-h-[calc(100dvh-10rem)] w-full max-w-[100vw] object-contain sm:max-w-[calc(100vw-26rem)]"
							style={dragStyle}
							onTransitionEnd={finishDragAnimation}
							controls
							autoPlay
						/>
					</div>
				)}
				{!isImageZoomed && total !== undefined && total > 0 && (
					<div className="pointer-events-none absolute top-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-sm text-white">
						{(currentIndex ?? 0) + 1} / {total}
					</div>
				)}
				{!isImageZoomed && (
					<>
						<div className="group pointer-events-none absolute inset-y-4 left-0 z-10 hidden w-[clamp(3rem,15vw,12rem)] -translate-x-1/4 items-center justify-start transition-transform duration-200 ease-out hover:translate-x-0 sm:[@media(hover:hover)]:flex">
							{previousUrl && (
								<button
									type="button"
									className="pointer-events-auto max-h-[72dvh] max-w-full cursor-w-resize"
									onClick={() => previousMedia && selectMedia(previousMedia)}
								>
									{previousMedia?.type === 'image' ? (
										<img
											src={previousUrl}
											alt=""
											draggable={false}
											className="max-h-[72dvh] max-w-full object-contain opacity-80"
											style={
												previousViewTransitionName
													? { viewTransitionName: previousViewTransitionName }
													: undefined
											}
										/>
									) : (
										<video
											src={previousUrl}
											className="max-h-[72dvh] max-w-full object-contain opacity-80"
											muted
											playsInline
											preload="metadata"
										/>
									)}
								</button>
							)}
						</div>
						<div className="group pointer-events-none absolute inset-y-4 right-0 z-10 hidden w-[clamp(3rem,15vw,12rem)] translate-x-1/4 items-center justify-end transition-transform duration-200 ease-out hover:translate-x-0 sm:[@media(hover:hover)]:flex">
							{nextUrl && (
								<button
									type="button"
									className="pointer-events-auto max-h-[72dvh] max-w-full cursor-e-resize"
									onClick={() => nextMedia && selectMedia(nextMedia)}
								>
									{nextMedia?.type === 'image' ? (
										<img
											src={nextUrl}
											alt=""
											draggable={false}
											className="max-h-[72dvh] max-w-full object-contain opacity-80"
											style={
												nextViewTransitionName
													? { viewTransitionName: nextViewTransitionName }
													: undefined
											}
										/>
									) : (
										<video
											src={nextUrl}
											className="max-h-[72dvh] max-w-full object-contain opacity-80"
											muted
											playsInline
											preload="metadata"
										/>
									)}
								</button>
							)}
						</div>
					</>
				)}
			</div>
			<div className="z-zoomed-media-backdrop fixed inset-0 backdrop-blur-xl backdrop-brightness-75" />
		</>
	);
};

export default ZoomedInMedia;
