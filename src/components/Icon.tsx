import { SVGProps } from 'react';
import ArrowLeft from '../assets/icons/arrow-left.svg?react';
import Download from '../assets/icons/download.svg?react';
import Filter from '../assets/icons/filter.svg?react';
import Home from '../assets/icons/home.svg?react';
import Info from '../assets/icons/info.svg?react';
import Link from '../assets/icons/link.svg?react';
import Masonry from '../assets/icons/masonry.svg?react';
import PageInfo from '../assets/icons/page-info.svg?react';
import PanZoom from '../assets/icons/pan-zoom.svg?react';
import Settings from '../assets/icons/settings.svg?react';
import VerticalList from '../assets/icons/vertical-list.svg?react';
import Debug from '../assets/icons/debug.svg?react';
import Refresh from '../assets/icons/refresh.svg?react';
import Sort from '../assets/icons/sort.svg?react';
import Shuffle from '../assets/icons/shuffle.svg?react';
import ClockArrowDown from '../assets/icons/clock-arrow-down.svg?react';
import ClockArrowUp from '../assets/icons/clock-arrow-up.svg?react';
import PhotoLibrary from '../assets/icons/photo-library.svg?react';
import LightMode from '../assets/icons/light-mode.svg?react';
import DarkMode from '../assets/icons/dark-mode.svg?react';
import Close from '../assets/icons/close.svg?react';
import Menu from '../assets/icons/menu.svg?react';

export interface IconProps extends SVGProps<SVGSVGElement> {
	icon: keyof typeof mapIconToComponent;
}

const mapIconToComponent = {
	'arrow-left': ArrowLeft,
	download: Download,
	filter: Filter,
	home: Home,
	info: Info,
	link: Link,
	masonry: Masonry,
	'page-info': PageInfo,
	'pan-zoom': PanZoom,
	settings: Settings,
	'vertical-list': VerticalList,
	debug: Debug,
	refresh: Refresh,
	sort: Sort,
	shuffle: Shuffle,
	'clock-arrow-down': ClockArrowDown,
	'clock-arrow-up': ClockArrowUp,
	'photo-library': PhotoLibrary,
	'light-mode': LightMode,
	'dark-mode': DarkMode,
	close: Close,
	menu: Menu,
};

const Icon = ({ icon, ...props }: IconProps) => {
	const Component = mapIconToComponent[icon];
	return Component ? <Component {...props} /> : null;
};

export default Icon;
