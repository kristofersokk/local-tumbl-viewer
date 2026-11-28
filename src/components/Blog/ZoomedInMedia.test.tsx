import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import ZoomedInMedia from './ZoomedInMedia';

const previous = { name: 'previous', type: 'image' } as const;
const next = { name: 'next', type: 'image' } as const;

function renderViewer(
	transformMediaUrl: (name: string | string[]) => Promise<{
		original: string;
		transformed: string;
	}> = vi.fn(async (name: string | string[]) => ({
		original: String(name),
		transformed: String(name),
	}))
) {
	const selectMedia = vi.fn();
	const zoomOut = vi.fn();
	const dismissFromBackground = vi.fn();
	const { container, unmount } = render(
		<ZoomedInMedia
			media={{ name: 'current', type: 'image', url: 'current.jpg' }}
			previousMedia={previous}
			nextMedia={next}
			transformMediaUrl={transformMediaUrl}
			selectMedia={selectMedia}
			zoomOut={zoomOut}
			dismissFromBackground={dismissFromBackground}
		/>
	);
	const image = container.querySelector('img')!;
	Object.defineProperties(image, {
		naturalWidth: { value: 400 },
		naturalHeight: { value: 400 },
	});
	vi.spyOn(image, 'getBoundingClientRect').mockReturnValue({
		left: 0,
		top: 0,
		right: 400,
		bottom: 400,
		width: 400,
		height: 400,
		x: 0,
		y: 0,
		toJSON: () => ({}),
	});
	const wrapper = container.querySelector('.react-transform-wrapper')!;
	return {
		container,
		wrapper,
		image,
		selectMedia,
		zoomOut,
		dismissFromBackground,
		unmount,
	};
}

function touch(clientX: number, clientY: number) {
	return { clientX, clientY, identifier: 1 };
}

function serializedTransform(value: string) {
	const element = document.createElement('div');
	element.style.transform = value;
	return element.style.transform;
}

describe('zoomed media touch gestures', () => {
	it.each([
		[-100, next],
		[100, previous],
	])(
		'moves the photo with a horizontal swipe and selects adjacent media',
		async (x, target) => {
			const { container, wrapper, image, selectMedia, zoomOut } =
				renderViewer();
			await waitFor(() =>
				expect(
					container.querySelector(`img[src="${target.name}"]`)
				).not.toBeNull()
			);
			fireEvent.touchStart(wrapper, { touches: [touch(200, 200)] });
			fireEvent.touchMove(wrapper, { touches: [touch(200 + x, 215)] });
			expect(image.style.transform).toBe(
				serializedTransform(`translate3d(${x}px, 0px, 0)`)
			);
			expect(
				container
					.querySelector('div[aria-hidden="true"] img')
					?.getAttribute('src')
			).toBe(target.name);
			const preview = container.querySelector<HTMLElement>(
				'div[aria-hidden="true"]'
			)!;
			expect(preview.style.transform).toBe(
				serializedTransform(
					x < 0
						? 'translate3d(calc(100vw + 16px - 100px), 0, 0)'
						: 'translate3d(calc(-100vw - 16px + 100px), 0, 0)'
				)
			);
			fireEvent.touchMove(wrapper, { touches: [touch(200 + x, 350)] });
			expect(image.style.transform).toBe(
				serializedTransform(`translate3d(${x}px, 0px, 0)`)
			);
			fireEvent.touchEnd(wrapper, {
				touches: [],
				changedTouches: [touch(200 + x, 350)],
			});
			expect(selectMedia).not.toHaveBeenCalled();
			expect(zoomOut).not.toHaveBeenCalled();
			expect(image.style.transform).toBe(
				serializedTransform(
					`translate3d(${(x < 0 ? -1 : 1) * (window.innerWidth + 16)}px, 0px, 0)`
				)
			);
			expect(preview.style.transform).toBe(
				serializedTransform(
					x < 0
						? `translate3d(calc(100vw + 16px - ${window.innerWidth + 16}px), 0, 0)`
						: `translate3d(calc(-100vw - 16px + ${window.innerWidth + 16}px), 0, 0)`
				)
			);
			fireEvent.transitionEnd(image, { propertyName: 'transform' });
			expect(selectMedia).toHaveBeenCalledWith(target, {
				skipTransition: true,
			});
			expect(
				container.querySelector('div[aria-hidden="true"] img')
			).not.toBeNull();
		}
	);

	it.each([-100, 100])(
		'moves the photo with a vertical swipe and closes the preview',
		y => {
			const { wrapper, image, selectMedia, zoomOut } = renderViewer();
			fireEvent.touchStart(wrapper, { touches: [touch(200, 200)] });
			fireEvent.touchMove(wrapper, { touches: [touch(215, 200 + y)] });
			expect(image.style.transform).toBe(
				serializedTransform(`translate3d(0px, ${y}px, 0)`)
			);
			fireEvent.touchEnd(wrapper, {
				touches: [],
				changedTouches: [touch(215, 200 + y)],
			});
			expect(zoomOut).toHaveBeenCalledOnce();
			expect(selectMedia).not.toHaveBeenCalled();
		}
	);

	it('does not navigate on an edge tap and resets a short drag', () => {
		const { wrapper, image, selectMedia, zoomOut, dismissFromBackground } =
			renderViewer();
		fireEvent.touchStart(wrapper, { touches: [touch(10, 200)] });
		fireEvent.touchMove(wrapper, { touches: [touch(30, 200)] });
		fireEvent.touchEnd(wrapper, {
			touches: [],
			changedTouches: [touch(30, 200)],
		});
		expect(image.style.transform).toBe(
			serializedTransform('translate3d(0px, 0px, 0)')
		);
		expect(selectMedia).not.toHaveBeenCalled();
		expect(zoomOut).not.toHaveBeenCalled();
		expect(dismissFromBackground).not.toHaveBeenCalled();
	});

	it('cancels the swipe when a second finger starts a pinch', () => {
		const { wrapper, image, selectMedia, zoomOut } = renderViewer();
		fireEvent.touchStart(wrapper, { touches: [touch(200, 200)] });
		fireEvent.touchMove(wrapper, { touches: [touch(150, 200)] });
		fireEvent.touchStart(wrapper, {
			touches: [touch(150, 200), { ...touch(250, 200), identifier: 2 }],
		});
		fireEvent.touchEnd(wrapper, {
			touches: [],
			changedTouches: [touch(50, 200)],
		});
		expect(image.style.transform).toBe(
			serializedTransform('translate3d(0px, 0px, 0)')
		);
		expect(selectMedia).not.toHaveBeenCalled();
		expect(zoomOut).not.toHaveBeenCalled();
	});

	it('completes once if the browser does not fire a transition event', async () => {
		const { container, wrapper, image, selectMedia } = renderViewer();
		await waitFor(() =>
			expect(container.querySelector('img[src="next"]')).not.toBeNull()
		);
		vi.useFakeTimers();
		try {
			fireEvent.touchStart(wrapper, { touches: [touch(200, 200)] });
			fireEvent.touchMove(wrapper, { touches: [touch(100, 200)] });
			fireEvent.touchEnd(wrapper, {
				touches: [],
				changedTouches: [touch(100, 200)],
			});
			act(() => {
				vi.advanceTimersByTime(199);
			});
			expect(selectMedia).not.toHaveBeenCalled();
			act(() => {
				vi.advanceTimersByTime(51);
			});
			expect(selectMedia).toHaveBeenCalledOnce();
			expect(selectMedia).toHaveBeenCalledWith(next, { skipTransition: true });
			fireEvent.transitionEnd(image, { propertyName: 'transform' });
			expect(selectMedia).toHaveBeenCalledOnce();
		} finally {
			vi.useRealTimers();
		}
	});

	it('cancels a pending swipe when the preview unmounts', async () => {
		const { container, wrapper, selectMedia, unmount } = renderViewer();
		await waitFor(() =>
			expect(container.querySelector('img[src="next"]')).not.toBeNull()
		);
		vi.useFakeTimers();
		try {
			fireEvent.touchStart(wrapper, { touches: [touch(200, 200)] });
			fireEvent.touchMove(wrapper, { touches: [touch(100, 200)] });
			fireEvent.touchEnd(wrapper, {
				touches: [],
				changedTouches: [touch(100, 200)],
			});
			unmount();
			act(() => {
				vi.advanceTimersByTime(250);
			});
			expect(selectMedia).not.toHaveBeenCalled();
		} finally {
			vi.useRealTimers();
		}
	});

	it('shows the available adjacent photo without waiting for the other side', async () => {
		const transformMediaUrl = vi.fn((name: string | string[]) =>
			name === 'previous'
				? new Promise<{ original: string; transformed: string }>(() => {})
				: Promise.resolve({ original: 'next', transformed: 'next' })
		);
		const { container, wrapper } = renderViewer(transformMediaUrl);
		await waitFor(() =>
			expect(container.querySelector('img[src="next"]')).not.toBeNull()
		);
		fireEvent.touchStart(wrapper, { touches: [touch(200, 200)] });
		fireEvent.touchMove(wrapper, { touches: [touch(100, 210)] });
		expect(
			container
				.querySelector('div[aria-hidden="true"] img')
				?.getAttribute('src')
		).toBe('next');
	});
});
