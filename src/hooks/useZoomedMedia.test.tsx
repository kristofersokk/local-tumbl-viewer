import {
	act,
	fireEvent,
	render,
	renderHook,
	waitFor,
} from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { getMediaViewTransitionName } from 'Utils/viewTransitionUtils';

import useZoomedMedia from './useZoomedMedia';

describe('zoomed media transitions', () => {
	const originalStartViewTransition = Object.getOwnPropertyDescriptor(
		document,
		'startViewTransition'
	);

	afterEach(() => {
		if (originalStartViewTransition) {
			Object.defineProperty(
				document,
				'startViewTransition',
				originalStartViewTransition
			);
		} else {
			Reflect.deleteProperty(document, 'startViewTransition');
		}
	});

	it.each([true, false])(
		'does not snapshot the first image on navigation (opening transition finished: %s)',
		async finishOpening => {
			const finishTransitions: (() => void)[] = [];
			const snapshotNames: { old: string[]; new: string[] }[] = [];
			const getSnapshotNames = () =>
				Array.from(document.querySelectorAll<HTMLElement>('[style]'))
					.map(element => element.style.viewTransitionName)
					.filter(Boolean);
			Object.defineProperty(document, 'startViewTransition', {
				configurable: true,
				value: (update: () => void) => {
					const old = getSnapshotNames();
					update();
					snapshotNames.push({ old, new: getSnapshotNames() });
					return {
						finished: new Promise<void>(resolve => {
							finishTransitions.push(resolve);
						}),
					};
				},
			});

			const sortedMedia: Parameters<typeof useZoomedMedia>[0]['sortedMedia'] =
				[];
			const transformMediaUrl = vi.fn(async (name: string) => ({
				original: name,
				transformed: name,
				localFileNames: [name],
			}));
			const navigateOutOfMedia = vi.fn();

			function Viewer() {
				const [name, setName] = useState<string | undefined>();
				const {
					zoomedInMedia,
					transitioningMediaName,
					previewTransitionMediaName,
					outgoingTransitionMedia,
					zoomInToMedia,
				} = useZoomedMedia({
					zoomedMediaName: name,
					sortedMedia,
					transformMediaUrl,
					zoomToMedia: setName,
					navigateOutOfMedia,
				});
				return (
					<>
						{zoomedInMedia && (
							<img
								alt="current"
								src={zoomedInMedia.url}
								style={{
									viewTransitionName:
										previewTransitionMediaName || outgoingTransitionMedia
											? 'none'
											: getMediaViewTransitionName(zoomedInMedia.name),
								}}
							/>
						)}
						{['first', 'second'].map(item => (
							<button
								key={item}
								onClick={() => zoomInToMedia({ name: item, type: 'image' })}
								style={
									transitioningMediaName === item &&
									zoomedInMedia?.name !== item
										? { viewTransitionName: getMediaViewTransitionName(item) }
										: undefined
								}
							>
								{item}
							</button>
						))}
					</>
				);
			}

			const { getByText } = render(<Viewer />);
			fireEvent.click(getByText('first'));
			await waitFor(() => expect(snapshotNames).toHaveLength(1));
			await waitFor(() =>
				expect(getByText('first').style.viewTransitionName).toBe('')
			);
			if (finishOpening) {
				await act(async () => finishTransitions[0]());
			}

			fireEvent.click(getByText('second'));
			await waitFor(() => expect(snapshotNames).toHaveLength(2));
			expect(snapshotNames[1].new).not.toContain(
				getMediaViewTransitionName('first')
			);
			if (!finishOpening) {
				await act(async () => finishTransitions[0]());
			}
			await act(async () => finishTransitions[1]());
			expect(
				document.querySelector('img[alt="current"]')?.getAttribute('style')
			).toContain(getMediaViewTransitionName('second'));
		}
	);

	it('clears transition state when view transitions are unavailable', async () => {
		Object.defineProperty(document, 'startViewTransition', {
			configurable: true,
			value: undefined,
		});
		const sortedMedia: Parameters<typeof useZoomedMedia>[0]['sortedMedia'] = [];
		const transformMediaUrl = vi.fn(async (name: string) => ({
			original: name,
			transformed: name,
			localFileNames: [name],
		}));
		const zoomToMedia = vi.fn();
		const navigateOutOfMedia = vi.fn();
		const { result, rerender } = renderHook<
			ReturnType<typeof useZoomedMedia>,
			{ name: string | undefined }
		>(
			({ name }: { name: string | undefined }) =>
				useZoomedMedia({
					zoomedMediaName: name,
					sortedMedia,
					transformMediaUrl,
					zoomToMedia,
					navigateOutOfMedia,
				}),
			{ initialProps: { name: 'first' } }
		);

		await waitFor(() =>
			expect(result.current.zoomedInMedia?.name).toBe('first')
		);
		expect(result.current.transitioningMediaName).toBeNull();
		rerender({ name: undefined });
		await waitFor(() => expect(result.current.zoomedInMedia).toBeNull());
		expect(result.current.transitioningMediaName).toBeNull();
	});

	it('does not start a view transition after a completed swipe', async () => {
		const startViewTransition = vi.fn((update: () => void) => {
			update();
			return { finished: Promise.resolve() };
		});
		Object.defineProperty(document, 'startViewTransition', {
			configurable: true,
			value: startViewTransition,
		});
		const sortedMedia: Parameters<typeof useZoomedMedia>[0]['sortedMedia'] = [];
		const transformMediaUrl = vi.fn(async (name: string) => ({
			original: name,
			transformed: name,
			localFileNames: [name],
		}));
		const zoomToMedia = vi.fn();
		const navigateOutOfMedia = vi.fn();
		const { result, rerender } = renderHook<
			ReturnType<typeof useZoomedMedia>,
			{ name: string | undefined }
		>(
			({ name }) =>
				useZoomedMedia({
					zoomedMediaName: name,
					sortedMedia,
					transformMediaUrl,
					zoomToMedia,
					navigateOutOfMedia,
				}),
			{ initialProps: { name: 'first' } }
		);
		await waitFor(() =>
			expect(result.current.zoomedInMedia?.name).toBe('first')
		);
		act(() =>
			result.current.zoomInToMedia(
				{ name: 'second', type: 'image' },
				{ skipTransition: true }
			)
		);
		rerender({ name: 'second' });
		await waitFor(() =>
			expect(result.current.zoomedInMedia?.name).toBe('second')
		);
		expect(startViewTransition).toHaveBeenCalledTimes(1);
		expect(result.current.previewTransitionMediaName).toBeNull();
		expect(result.current.outgoingTransitionMedia).toBeNull();
	});

	it('keeps swipe navigation transition-free if media data changes while loading', async () => {
		const startViewTransition = vi.fn((update: () => void) => {
			update();
			return { finished: Promise.resolve() };
		});
		Object.defineProperty(document, 'startViewTransition', {
			configurable: true,
			value: startViewTransition,
		});
		const sortedMedia: Parameters<typeof useZoomedMedia>[0]['sortedMedia'] = [];
		const updatedMedia: Parameters<typeof useZoomedMedia>[0]['sortedMedia'] =
			[];
		const pending: ((value: {
			original: string;
			transformed: string;
		}) => void)[] = [];
		const transformMediaUrl = vi.fn((name: string) =>
			name === 'first'
				? Promise.resolve({ original: name, transformed: name })
				: new Promise<{ original: string; transformed: string }>(resolve =>
						pending.push(resolve)
					)
		);
		const zoomToMedia = vi.fn();
		const navigateOutOfMedia = vi.fn();
		const { result, rerender } = renderHook(
			({ name, mediaList }) =>
				useZoomedMedia({
					zoomedMediaName: name,
					sortedMedia: mediaList,
					transformMediaUrl,
					zoomToMedia,
					navigateOutOfMedia,
				}),
			{ initialProps: { name: 'first', mediaList: sortedMedia } }
		);
		await waitFor(() =>
			expect(result.current.zoomedInMedia?.name).toBe('first')
		);
		act(() =>
			result.current.zoomInToMedia(
				{ name: 'second', type: 'image' },
				{ skipTransition: true }
			)
		);
		rerender({ name: 'second', mediaList: sortedMedia });
		rerender({ name: 'second', mediaList: updatedMedia });
		expect(pending).toHaveLength(2);
		await act(async () =>
			pending[1]({ original: 'second', transformed: 'second' })
		);
		expect(result.current.zoomedInMedia?.name).toBe('second');
		expect(startViewTransition).toHaveBeenCalledTimes(1);
	});

	it('does not open a photo after navigation away while its URL is resolving', async () => {
		let resolveUrl!: (value: { original: string; transformed: string }) => void;
		const sortedMedia: Parameters<typeof useZoomedMedia>[0]['sortedMedia'] = [];
		const transformMediaUrl = vi.fn(
			() =>
				new Promise<{ original: string; transformed: string }>(resolve => {
					resolveUrl = resolve;
				})
		);
		const zoomToMedia = vi.fn();
		const navigateOutOfMedia = vi.fn();
		const { result, rerender } = renderHook<
			ReturnType<typeof useZoomedMedia>,
			{ name: string | undefined }
		>(
			({ name }: { name: string | undefined }) =>
				useZoomedMedia({
					zoomedMediaName: name,
					sortedMedia,
					transformMediaUrl,
					zoomToMedia,
					navigateOutOfMedia,
				}),
			{ initialProps: { name: 'first' } }
		);

		rerender({ name: undefined });
		await act(async () =>
			resolveUrl({ original: 'first', transformed: 'first' })
		);
		expect(result.current.zoomedInMedia).toBeNull();
	});

	it('clears opening transition state when navigation returns to the current photo', async () => {
		let finishOpening!: () => void;
		let resolveNext!: (value: {
			original: string;
			transformed: string;
		}) => void;
		Object.defineProperty(document, 'startViewTransition', {
			configurable: true,
			value: (update: () => void) => {
				update();
				return {
					finished: new Promise<void>(resolve => {
						finishOpening = resolve;
					}),
				};
			},
		});
		const sortedMedia: Parameters<typeof useZoomedMedia>[0]['sortedMedia'] = [];
		const transformMediaUrl = vi.fn((name: string) =>
			name === 'first'
				? Promise.resolve({ original: name, transformed: name })
				: new Promise<{ original: string; transformed: string }>(resolve => {
						resolveNext = resolve;
					})
		);
		const zoomToMedia = vi.fn();
		const navigateOutOfMedia = vi.fn();
		const { result, rerender } = renderHook<
			ReturnType<typeof useZoomedMedia>,
			{ name: string | undefined }
		>(
			({ name }) =>
				useZoomedMedia({
					zoomedMediaName: name,
					sortedMedia,
					transformMediaUrl,
					zoomToMedia,
					navigateOutOfMedia,
				}),
			{ initialProps: { name: 'first' } }
		);

		await waitFor(() =>
			expect(result.current.zoomedInMedia?.name).toBe('first')
		);
		rerender({ name: 'second' });
		rerender({ name: 'first' });
		await act(async () => finishOpening());
		expect(result.current.transitioningMediaName).toBeNull();
		await act(async () =>
			resolveNext({ original: 'second', transformed: 'second' })
		);
		expect(result.current.zoomedInMedia?.name).toBe('first');
	});
});
