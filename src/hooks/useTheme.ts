import { useCallback, useSyncExternalStore } from 'react';
import {
	getResolvedTheme,
	getThemePreference,
	setThemePreference,
	subscribeToTheme,
} from 'Utils/themeUtils';

const useTheme = () => {
	const preference = useSyncExternalStore(subscribeToTheme, getThemePreference);
	const theme = useSyncExternalStore(subscribeToTheme, getResolvedTheme);

	const toggleTheme = useCallback(() => {
		setThemePreference(
			document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
		);
	}, []);

	return { theme, preference, setThemePreference, toggleTheme };
};

export default useTheme;
