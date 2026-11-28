import classNames from 'classnames';
import IconButton from 'Components/IconButton';
import Tooltip from 'Components/Tooltip';
import { BlogSorting as BlogSortingType } from 'Hooks/useBlogViewSettings';
import { useTransition } from 'react';

interface BlogSortingProps {
	sorting: BlogSortingType;
}

const BlogSorting = ({
	sorting: {
		sortingField,
		sortingDirection,
		setSortingField,
		setSortingDirection,
	},
}: BlogSortingProps) => {
	const [isShufflePending, startShuffleTransition] = useTransition();
	const [isAscCreatedAtPending, startAscCreatedAtTransition] = useTransition();
	const [isDescCreatedAtPending, startDescCreatedAtTransition] =
		useTransition();

	return (
		<>
			<div className="flex items-center">
				<span className="align-middle text-sm">Sorting:</span>
			</div>
			<div className="flex items-center gap-1">
				<Tooltip content={<p>Shuffle</p>}>
					<IconButton
						icon="shuffle"
						aria-label="Shuffle"
						aria-pressed={sortingField === 'shuffle'}
						className={classNames({
							'bg-control-bg-strong': sortingField === 'shuffle',
						})}
						onClick={() =>
							startShuffleTransition(() => setSortingField('shuffle'))
						}
						isLoading={isShufflePending}
					/>
				</Tooltip>
				<Tooltip content={<p>Sort Asc by Created Time</p>}>
					<IconButton
						icon="clock-arrow-down"
						aria-label="Sort oldest first"
						aria-pressed={
							sortingField === 'createdBy' && sortingDirection === 'asc'
						}
						className={classNames({
							'bg-control-bg-strong':
								sortingField === 'createdBy' && sortingDirection === 'asc',
						})}
						onClick={() => {
							startAscCreatedAtTransition(() => {
								setSortingField('createdBy');
								setSortingDirection('asc');
							});
						}}
						isLoading={isAscCreatedAtPending}
					/>
				</Tooltip>
				<Tooltip content={<p>Sort Desc by Created Time</p>}>
					<IconButton
						icon="clock-arrow-up"
						aria-label="Sort newest first"
						aria-pressed={
							sortingField === 'createdBy' && sortingDirection === 'desc'
						}
						className={classNames({
							'bg-control-bg-strong':
								sortingField === 'createdBy' && sortingDirection === 'desc',
						})}
						onClick={() => {
							startDescCreatedAtTransition(() => {
								setSortingField('createdBy');
								setSortingDirection('desc');
							});
						}}
						isLoading={isDescCreatedAtPending}
					/>
				</Tooltip>
			</div>
		</>
	);
};

export default BlogSorting;
