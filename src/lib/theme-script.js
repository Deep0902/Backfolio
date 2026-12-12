// Plain module (no "use client") so the server layout can inline the script string.
export const THEME_KEY = "stocksim-theme";
export const THEME_COLORS = { light: "#ffffff", dark: "#121212" }; // browser/phone bar colour = navbar colour

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");
if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
document.documentElement.classList.toggle("dark",t==="dark");
var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="dark"?"${THEME_COLORS.dark}":"${THEME_COLORS.light}";}catch(e){}})();`;

