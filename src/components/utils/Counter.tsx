interface CounterProps {
	count: number | undefined;
}

const Counter = ({ count }: CounterProps) => {
	if (count === undefined) return null;

	return (
		<span className="bg-counter text-counter-text absolute right-0 bottom-0 flex h-4 min-w-4 items-center justify-center rounded-full px-0.5 text-xs leading-none">
			{count}
		</span>
	);
};

export default Counter;
