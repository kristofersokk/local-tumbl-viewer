import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import { Toast } from 'radix-ui';

import Initializer from 'Components/Initializer';
import ServiceWorkerGuard from 'Components/service-worker/ServiceWorkerGuard';

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
		},
	},
});

export const Route = createRootRoute({
	component: () => (
		<>
			<QueryClientProvider client={queryClient}>
				<Toast.Provider swipeDirection="right">
					<ServiceWorkerGuard>
						<Initializer>
							<Outlet />
						</Initializer>
					</ServiceWorkerGuard>
				</Toast.Provider>
				{import.meta.env.DEV ? (
					<div className="hidden md:block">
						<ReactQueryDevtools initialIsOpen={false} />
					</div>
				) : null}
			</QueryClientProvider>
			<div className="hidden md:block">
				<TanStackRouterDevtools />
			</div>
		</>
	),
});
