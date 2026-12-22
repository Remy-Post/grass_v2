export const THEME_KEY = 'lawnguy-theme';

/** Runs before the first paint, so a night visitor never sees a white flash. */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}
if(t!=='light'&&t!=='night')t=matchMedia('(prefers-color-scheme: dark)').matches?'night':'light';
document.documentElement.dataset.lawnguyTheme=t})()`;
