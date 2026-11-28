import classNames from 'classnames';
import IconButton from 'Components/IconButton';
import Tooltip from 'Components/Tooltip';
import {
	BlogParams,
	BlogSorting as BlogSortingType,
} from 'Hooks/useBlogViewSettings';
import { Popover, Slider, Switch } from 'radix-ui';
import { useState } from 'react';
import BlogSorting from './BlogSorting';

interface BlogSettingsProps {
	params: BlogParams;
	sorting: BlogSortingType;
	inline?: boolean;
}

const BlogSettings = ({
	params,
	sorting,
	inline = false,
}: BlogSettingsProps) => {
	const {
		layoutMode,
		setLayoutMode,
		columnWidthRem,
		setColumnWidthRem,
		collapsedHeightPercent,
		setCollapsedHeightPercent,
		showDate,
		setShowDate,
		showPostLink,
		setShowPostLink,
		showRebloggedInfo,
		setShowRebloggedInfo,
		showTags,
		setShowTags,
		fallbackToOnlineMedia,
		setFallbackToOnlineMedia,
		debugMode,
		setDebugMode,
	} = params;

	const [open, setOpen] = useState(false);

	const content = (
		<div
			className={classNames(
				'flex flex-col gap-4',
				inline ? 'px-2 pt-2 pb-4' : 'bg-popover-background rounded-lg px-3 py-4'
			)}
		>
			{!inline && <p className="text-lg">Settings</p>}
			<div
				className={classNames(
					'grid gap-4',
					inline ? 'grid-cols-1 gap-y-2' : 'grid-cols-[auto_1fr]'
				)}
			>
				<BlogSorting sorting={sorting} />
				<div className="flex items-center">
					<span className="align-middle text-sm">Layout:</span>
				</div>
				<div className="flex items-center gap-1">
					<Tooltip content={<p>Masonry</p>}>
						<IconButton
							icon="masonry"
							aria-label="Masonry"
							aria-pressed={layoutMode === 'masonry'}
							className={classNames({
								'bg-control-bg-strong': layoutMode === 'masonry',
							})}
							onClick={() => setLayoutMode('masonry')}
						/>
					</Tooltip>
					<Tooltip content={<p>Vertical List</p>}>
						<IconButton
							icon="vertical-list"
							aria-label="Vertical list"
							aria-pressed={layoutMode === 'list'}
							className={classNames({
								'bg-control-bg-strong': layoutMode === 'list',
							})}
							onClick={() => setLayoutMode('list')}
						/>
					</Tooltip>
					<Tooltip content={<p>Photo Library</p>}>
						<IconButton
							icon="photo-library"
							aria-label="Photo library"
							aria-pressed={layoutMode === 'media'}
							className={classNames({
								'bg-control-bg-strong': layoutMode === 'media',
							})}
							onClick={() => setLayoutMode('media')}
						/>
					</Tooltip>
				</div>
				<span className="text-sm">Column width:</span>
				<div className="flex items-center gap-2">
					<Slider.Root
						className={classNames('SliderRoot', inline && '!w-full min-w-0')}
						min={10}
						max={60}
						step={1}
						value={[columnWidthRem]}
						onValueChange={value => setColumnWidthRem(value[0])}
					>
						<Slider.Track className="SliderTrack">
							<Slider.Range className="SliderRange" />
						</Slider.Track>
						<Slider.Thumb className="SliderThumb" aria-label="Column width" />
					</Slider.Root>
					<span className="text-sm">{columnWidthRem}rem</span>
				</div>
				{layoutMode === 'masonry' && (
					<>
						<span className="text-sm">Post collapsed height:</span>
						<div className="flex items-center gap-2">
							<Slider.Root
								className={classNames(
									'SliderRoot',
									inline && '!w-full min-w-0'
								)}
								min={5}
								max={200}
								step={1}
								value={[collapsedHeightPercent]}
								onValueChange={value => setCollapsedHeightPercent(value[0])}
							>
								<Slider.Track className="SliderTrack">
									<Slider.Range className="SliderRange" />
								</Slider.Track>
								<Slider.Thumb
									className="SliderThumb"
									aria-label="Post collapsed height"
								/>
							</Slider.Root>
							<span className="text-sm">{collapsedHeightPercent}%</span>
						</div>
					</>
				)}
			</div>
			<div
				className={classNames(
					'grid gap-4',
					inline
						? 'grid-cols-[1fr_auto] items-center gap-y-3'
						: 'grid-cols-[auto_auto_auto_auto]'
				)}
			>
				<div className="flex items-center">
					<span className="text-sm">Show date:</span>
				</div>
				<div className="flex items-center">
					<div className="flex items-center gap-2">
						<Switch.Root
							className="SwitchRoot"
							aria-label="Show date"
							checked={showDate}
							onCheckedChange={setShowDate}
						>
							<Switch.Thumb className="SwitchThumb" />
						</Switch.Root>
					</div>
				</div>
				<div className="flex items-center">
					<span className="text-sm">Show post link:</span>
				</div>
				<div className="flex items-center">
					<div className="flex items-center gap-2">
						<Switch.Root
							className="SwitchRoot"
							aria-label="Show post link"
							checked={showPostLink}
							onCheckedChange={setShowPostLink}
						>
							<Switch.Thumb className="SwitchThumb" />
						</Switch.Root>
					</div>
				</div>
				<div className="flex items-center">
					<span className="text-sm">Show reblogged info:</span>
				</div>
				<div className="flex items-center">
					<div className="flex items-center gap-2">
						<Switch.Root
							className="SwitchRoot"
							aria-label="Show reblogged info"
							checked={showRebloggedInfo}
							onCheckedChange={setShowRebloggedInfo}
						>
							<Switch.Thumb className="SwitchThumb" />
						</Switch.Root>
					</div>
				</div>
				<div className="flex items-center">
					<span className="text-sm">Show tags:</span>
				</div>
				<div className="flex items-center">
					<div className="flex items-center gap-2">
						<Switch.Root
							className="SwitchRoot"
							aria-label="Show tags"
							checked={showTags}
							onCheckedChange={setShowTags}
						>
							<Switch.Thumb className="SwitchThumb" />
						</Switch.Root>
					</div>
				</div>
				<div className="flex items-center">
					<span className="text-sm">Fallback to online media:</span>
				</div>
				<div className="flex items-center">
					<div className="flex items-center gap-2">
						<Switch.Root
							className="SwitchRoot"
							aria-label="Fallback to online media"
							checked={fallbackToOnlineMedia}
							onCheckedChange={setFallbackToOnlineMedia}
						>
							<Switch.Thumb className="SwitchThumb" />
						</Switch.Root>
					</div>
				</div>
				<div className="flex items-center">
					<span className="text-sm">Debug mode:</span>
				</div>
				<div className="flex items-center">
					<div className="flex items-center gap-2">
						<Switch.Root
							className="SwitchRoot"
							aria-label="Debug mode"
							checked={debugMode}
							onCheckedChange={setDebugMode}
						>
							<Switch.Thumb className="SwitchThumb" />
						</Switch.Root>
					</div>
				</div>
			</div>
		</div>
	);

	if (inline) {
		return content;
	}

	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<Tooltip content={<p>Settings</p>}>
				<Popover.Trigger asChild>
					<IconButton icon="page-info" aria-label="Settings" />
				</Popover.Trigger>
			</Tooltip>
			<Popover.Content
				align="end"
				sideOffset={5}
				className="z-popover shadow-popover-shadow/70 max-w-[90vw] shadow-2xl"
			>
				{content}
			</Popover.Content>
		</Popover.Root>
	);
};

export default BlogSettings;
