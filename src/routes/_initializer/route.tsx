import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { useContext } from 'react';

import Loader from 'Components/Loader';
import RootDirResetButton from 'Components/RootDirResetButton';
import RootDirSelector from 'Components/RootDirSelector';
import Center from 'Components/utils/Center';
import InitializationContext from 'Contexts/InitializationContext';

export const Route = createFileRoute('/_initializer')({
	component: InitializerGate,
});

function InitializerGate() {
	const { rootDirState } = useContext(InitializationContext);

	switch (rootDirState.state) {
		case 'noRootDir':
			return <RootDirSelector />;
		case 'notSupported':
			return (
				<div className="min-h-dvh">
					<nav
						className="AppBar items-center px-5 max-md:top-0 max-md:bottom-auto max-md:h-16 max-md:justify-end max-md:border-0 max-md:bg-transparent max-md:pb-0 max-md:shadow-none md:items-center"
						aria-label="Main navigation"
					>
						<span className="text-text-highlight hidden text-xl md:block">
							TumblViewer
						</span>
						<Link
							to="/about"
							className="bg-action-button-bg rounded-2xl px-4 py-2"
						>
							About
						</Link>
					</nav>
					<main className="flex min-h-dvh items-center justify-center px-6 pt-20 pb-8 text-center md:py-16">
						<div className="border-navbar-border bg-navbar shadow-header w-full max-w-md rounded-3xl border p-6">
							<h1 className="text-text-highlight text-2xl font-semibold">
								Browser not supported
							</h1>
							<p className="mt-4 leading-relaxed">
								This browser does not support the File System Access API. Try
								Chrome, Edge, Brave, Opera, or other Chromium browsers.
							</p>
						</div>
					</main>
				</div>
			);
		case 'error':
			return (
				<Center className="min-h-dvh flex-col gap-4 px-6 text-center">
					<h1 className="text-text-highlight text-2xl font-semibold">
						Could not open your archive
					</h1>
					<p className="max-w-md break-words">
						Error: {String(rootDirState.error)}
					</p>
					<RootDirResetButton />
				</Center>
			);
		case 'promptingUser':
			return (
				<Center className="h-dvh">
					<Loader type="clock" size={120} />
				</Center>
			);
		case 'ready':
			return <Outlet />;
		default:
			return null;
	}
}
