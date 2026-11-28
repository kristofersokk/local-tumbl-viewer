import { Link, useNavigate } from '@tanstack/react-router';
import { useRegisterSW } from 'virtual:pwa-register/react';

import MobileLibraryNavigation from './MobileLibraryNavigation';
import RootDirResetButton from './RootDirResetButton';
import ThemeSelector from './ThemeSelector';

const LibrarySettings = () => {
	const navigate = useNavigate({ from: '/' });
	const {
		needRefresh: [appHasUpdate],
		updateServiceWorker,
	} = useRegisterSW();

	return (
		<div className="min-h-dvh">
			<nav className="AppBar" aria-label="Main navigation">
				<MobileLibraryNavigation active="settings" />
				<Link
					to="/"
					search={{ view: undefined }}
					viewTransition
					className="bg-navbar border-navbar-border shadow-header hidden h-16 items-center rounded-br-3xl border-b px-6 md:flex"
				>
					Back to blogs
				</Link>
			</nav>
			<main className="mx-auto w-full max-w-xl px-4 pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pt-24">
				<h1 className="text-text-highlight text-2xl font-semibold">Settings</h1>
				<section className="border-navbar-border mt-6 border-b pb-5">
					<h2 className="text-text-highlight font-medium">Appearance</h2>
					<p className="mt-1 text-sm">Choose a theme or follow your device.</p>
					<div className="-mx-2 mt-3">
						<ThemeSelector />
					</div>
				</section>
				<div className="divide-navbar-border divide-y">
					<RootDirResetButton
						label="Reset directory"
						unstyled
						className="hover:bg-control-bg text-text-highlight min-h-16 w-full cursor-pointer px-2 text-left font-medium transition-colors"
						onReset={() =>
							void navigate({
								to: '/',
								search: { view: undefined },
								replace: true,
							})
						}
					/>
					{appHasUpdate && (
						<button
							className="hover:bg-control-bg text-text-highlight min-h-16 w-full cursor-pointer px-2 text-left font-medium transition-colors"
							onClick={() => void updateServiceWorker(true)}
						>
							Update available
						</button>
					)}
					<Link
						to="/about"
						search={{ from: 'settings' }}
						viewTransition
						className="hover:bg-control-bg text-text-highlight flex min-h-16 items-center px-2 font-medium transition-colors"
					>
						About
					</Link>
				</div>
			</main>
		</div>
	);
};

export default LibrarySettings;
