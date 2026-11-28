export type Theme = 'light' | 'dark';
export type ThemePreference = Theme | 'system';

const THEME_STORAGE_KEY = 'theme';
const THEME_CHANGE_EVENT = 'themechange';
const SYSTEM_THEME_QUERY = '(prefers-color-scheme: light)';

export const getThemePreference = (): ThemePreference => {
	const stored = localStorage.getItem(THEME_STORAGE_KEY);
	return stored === 'light' || stored === 'dark' ? stored : 'system';
};

const applyTheme = () => {
	const preference = getThemePreference();
	document.documentElement.dataset.theme =
		preference === 'system'
			? window.matchMedia(SYSTEM_THEME_QUERY).matches
				? 'light'
				: 'dark'
			: preference;
	window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
};

export const initializeTheme = () => {
	const media = window.matchMedia(SYSTEM_THEME_QUERY);
	const onSystemThemeChange = () => {
		if (getThemePreference() === 'system') applyTheme();
	};
	const onStorageChange = (event: StorageEvent) => {
		if (event.key === THEME_STORAGE_KEY || event.key === null) applyTheme();
	};
	media.addEventListener('change', onSystemThemeChange);
	window.addEventListener('storage', onStorageChange);
	applyTheme();
	return () => {
		media.removeEventListener('change', onSystemThemeChange);
		window.removeEventListener('storage', onStorageChange);
	};
};

export const setThemePreference = (preference: ThemePreference) => {
	localStorage.setItem(THEME_STORAGE_KEY, preference);
	applyTheme();
};

export const subscribeToTheme = (callback: () => void) => {
	window.addEventListener(THEME_CHANGE_EVENT, callback);
	return () => window.removeEventListener(THEME_CHANGE_EVENT, callback);
};

export const getResolvedTheme = (): Theme =>
	document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
