import { Link } from '@tanstack/react-router';
import classNames from 'classnames';

import Icon from './Icon';

interface MobileLibraryNavigationProps {
	active: 'blogs' | 'settings';
}

const MobileLibraryNavigation = ({ active }: MobileLibraryNavigationProps) => {
	const itemClass = (isActive: boolean) =>
		classNames(
			'flex w-1/2 flex-col items-center justify-center gap-1 border-t-2 text-xs font-medium transition-colors',
			isActive
				? 'border-focus-ring bg-control-bg-subtle text-text-highlight fill-text-highlight'
				: 'fill-text hover:bg-control-bg-subtle border-transparent'
		);

	return (
		<div className="flex h-16 w-full md:hidden">
			<Link
				to="/"
				search={{ view: undefined }}
				viewTransition
				aria-current={active === 'blogs' ? 'page' : undefined}
				className={itemClass(active === 'blogs')}
			>
				<Icon icon="home" className="size-5" />
				<span>Blogs</span>
			</Link>
			<Link
				to="/"
				search={{ view: 'settings' }}
				viewTransition
				aria-current={active === 'settings' ? 'page' : undefined}
				className={itemClass(active === 'settings')}
			>
				<Icon icon="settings" className="size-5" />
				<span>Settings</span>
			</Link>
		</div>
	);
};

export default MobileLibraryNavigation;
