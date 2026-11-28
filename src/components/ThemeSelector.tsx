import { useId } from 'react';
import useTheme from 'Hooks/useTheme';
import { ThemePreference } from 'Utils/themeUtils';

const options: { value: ThemePreference; label: string }[] = [
	{ value: 'system', label: 'Device' },
	{ value: 'dark', label: 'Dark' },
	{ value: 'light', label: 'Light' },
];

const ThemeSelector = () => {
	const { preference, setThemePreference } = useTheme();
	const name = useId();

	return (
		<fieldset className="min-w-0 px-2 py-2">
			<legend className="sr-only">Theme</legend>
			<div className="bg-control-bg-subtle border-navbar-border flex gap-1 rounded-lg border p-1">
				{options.map(option => (
					<label key={option.value} className="min-w-0 flex-1">
						<input
							type="radio"
							name={name}
							value={option.value}
							checked={preference === option.value}
							onChange={() => setThemePreference(option.value)}
							className="peer sr-only"
						/>
						<span className="hover:bg-control-bg peer-checked:bg-control-bg-strong peer-checked:text-text-highlight peer-focus-visible:outline-focus-ring block cursor-pointer rounded-md px-2 py-2 text-center text-sm font-medium transition-colors peer-focus-visible:outline-2">
							{option.label}
						</span>
					</label>
				))}
			</div>
		</fieldset>
	);
};

export default ThemeSelector;
