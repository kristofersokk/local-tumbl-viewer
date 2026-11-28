import { useNavigate } from '@tanstack/react-router';
import { useContext } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

import InitializationContext from 'Contexts/InitializationContext';
import HeaderPill from './HeaderPill';
import IconButton from './IconButton';
import Tooltip from './Tooltip';
import { withViewTransition } from 'Utils/viewTransitionUtils';

const RootDirSelector = () => {
	const navigate = useNavigate({ from: '/' });
	const { initializeRootDirHandle } = useContext(InitializationContext);

	const navigateToAbout = () => {
		withViewTransition(() => {
			void navigate({ to: '/about' });
		});
	};

	const {
		needRefresh: [appHasUpdate],
		updateServiceWorker,
	} = useRegisterSW();

	return (
		<div className="min-h-dvh w-full">
			<nav
				className="AppBar max-md:top-0 max-md:bottom-auto max-md:h-16 max-md:justify-end max-md:border-0 max-md:bg-transparent max-md:pb-0 max-md:shadow-none"
				aria-label="Main navigation"
			>
				<HeaderPill side="left" className="gap-3">
					<h3 className="text-text-highlight hidden text-xl md:block">
						TumblViewer
					</h3>
					<button
						className="bg-action-button-bg [&:hover]:bg-action-button-hover-bg cursor-pointer rounded-2xl px-4 py-2 transition-colors"
						onClick={navigateToAbout}
					>
						About
					</button>
				</HeaderPill>
				{appHasUpdate && (
					<HeaderPill side="right">
						<Tooltip content="Update available">
							<IconButton
								icon="download"
								aria-label="Update available"
								className="fill-download-icon-fill [&:hover]:bg-download-icon-hover"
								onClick={() => updateServiceWorker(true)}
							/>
						</Tooltip>
					</HeaderPill>
				)}
			</nav>
			<main className="flex min-h-dvh flex-col items-center justify-center px-6 pt-20 pb-8 text-center md:p-16">
				<div className="border-navbar-border bg-navbar shadow-header w-full max-w-md rounded-3xl border p-6 sm:p-10">
					<p className="text-text-tag text-sm font-medium tracking-wide uppercase">
						Your archive, locally
					</p>
					<h1 className="text-text-highlight mt-3 text-3xl font-semibold">
						Welcome to TumblViewer
					</h1>
					<p className="mt-4 leading-relaxed">
						Choose your TumblThree root directory (TumblrBlogs) to browse your
						downloaded blogs.
					</p>
					<button
						className="bg-control-bg-strong hover:bg-action-button-hover-bg text-text-highlight mt-6 min-h-12 w-full cursor-pointer rounded-2xl px-6 py-3 text-lg font-medium transition-colors"
						onClick={() => {
							withViewTransition(() => {
								initializeRootDirHandle?.({ allowPrompt: true });
							});
						}}
					>
						Initialize
					</button>
				</div>
			</main>
		</div>
	);
};

export default RootDirSelector;
