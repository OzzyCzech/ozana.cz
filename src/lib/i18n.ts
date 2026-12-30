export type Lang = "cs" | "en";

/** Every page in both languages. Astro knows the locales but not that the slugs differ. */
export const PAGES = {
	home: {cs: "/", en: "/en/"},
	projects: {cs: "/projekty/", en: "/en/projects/"},
	resume: {cs: "/zivotopis/", en: "/en/resume/"},
	contact: {cs: "/kontakt/", en: "/en/contact/"},
} satisfies Record<string, Record<Lang, string>>;

/** Narrows Astro.currentLocale, which Astro reads from the URL. */
export const getLang = (currentLocale: string | undefined): Lang => (currentLocale === "en" ? "en" : "cs");

/** Both addresses of the given page, undefined for pages outside PAGES (404). */
export const findTranslations = (pathname: string) =>
	Object.values(PAGES).find(({cs, en}) => cs === pathname || en === pathname);

/** Czech needs three forms: 1 rok, 2 roky, 5 let. English uses only `one` and `other`. */
export const plural = (lang: Lang, count: number, forms: {one: string; few?: string; other: string}) => {
	const rule = new Intl.PluralRules(lang).select(count);
	return `${count} ${(rule === "one" || rule === "few" ? forms[rule] : undefined) ?? forms.other}`;
};
