export const THEME_KEY = 'lawnguy-theme';
export const THEME_CHANGE = 'lawnguy-theme-change';

/**
 * Runs before the first paint, so a night visitor never sees a white flash. It runs again when the browser
 * brings back a page from before the visitor changed the theme, see on-return.ts.
 */
export const THEME_SCRIPT = `(function(){function set(){var t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}
if(t!=='light'&&t!=='night')t=matchMedia('(prefers-color-scheme: dark)').matches?'night':'light';
document.documentElement.dataset.lawnguyTheme=t;dispatchEvent(new Event('${THEME_CHANGE}'))}
set();addEventListener('pageshow',function(e){if(e.persisted)set()});
document.addEventListener('prerenderingchange',set)})()`;
