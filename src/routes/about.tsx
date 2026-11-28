import { createFileRoute, useNavigate } from '@tanstack/react-router';
import IconButton from 'Components/IconButton';
import { withViewTransition } from 'Utils/viewTransitionUtils';

export const Route = createFileRoute('/about')({
	component: About,
	validateSearch: (search: Record<string, unknown>): { from?: 'settings' } => ({
		from: search.from === 'settings' ? ('settings' as const) : undefined,
	}),
});

function About() {
	const navigate = useNavigate({ from: '/about' });
	const { from } = Route.useSearch();

	const goHome = () => {
		withViewTransition(() => {
			void navigate({ to: '/', search: { view: from } });
		});
	};

	return (
		<div className="min-h-dvh w-full">
			<nav
				className="z-sticky fixed top-0 left-0"
				aria-label="About navigation"
			>
				<IconButton
					icon="arrow-left"
					aria-label="Back"
					className="m-4"
					onClick={() => goHome()}
				/>
			</nav>
			<main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center px-6 pt-20 pb-8 md:py-20">
				<p className="text-text-tag text-sm font-medium tracking-wide uppercase">
					About
				</p>
				<h1 className="text-text-highlight mt-2 mb-6 text-4xl font-bold">
					Tumbl Viewer
				</h1>
				<div className="border-navbar-border bg-navbar shadow-header flex flex-col gap-5 rounded-3xl border p-6 leading-relaxed sm:p-8">
					<div>
						<span>A local viewer for Tumblr blogs downloaded by </span>
						<a
							className="underline"
							href="https://github.com/TumblThreeApp/TumblThree"
							target="_blank"
							rel="noopener noreferrer"
						>
							TumblThree
						</a>
					</div>
					<div>
						<span className="mr-2">Source code:</span>
						<a
							className="underline"
							href="https://github.com/kristofersokk/local-tumbl-viewer"
							target="_blank"
							rel="noopener noreferrer"
						>
							GitHub repository
						</a>
						<p className="mt-2">
							If you have issues or feature requests, please open an issue on
							the GitHub repository.
						</p>
						<div className="mt-5 flex flex-wrap items-center gap-4">
							<p>Please donate to support development</p>
							<a
								href="https://ko-fi.com/R6R2168JSZ"
								target="_blank"
								rel="noopener noreferrer"
							>
								<img
									height="36"
									className="h-9 border-0"
									src="https://storage.ko-fi.com/cdn/kofi5.png?v=6"
									alt="Buy Me a Coffee at ko-fi.com"
								/>
							</a>
						</div>
					</div>
					<a
						className="cursor-pointer text-xl underline"
						href="https://kristofersokk.dev"
						target="_blank"
						rel="noopener noreferrer"
					>
						My website
					</a>
				</div>
			</main>
		</div>
	);
}
