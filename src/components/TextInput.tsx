import classNames from 'classnames';

// oxlint-disable-next-line @typescript-eslint/no-empty-object-type
interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const TextInput = (props: TextInputProps) => {
	return (
		<input
			{...props}
			className={classNames(
				props.className,
				'bg-input-bg border-control-bg-strong placeholder:text-text/80 rounded-lg border px-2 py-1'
			)}
		/>
	);
};

export default TextInput;
