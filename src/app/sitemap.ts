import type { MetadataRoute } from 'next';
import { casePath, caseSlugs } from '@/content/projects';
import { homePath, siteUrl } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { fr: `${siteUrl}${homePath('fr')}`, en: siteUrl };
  const cases = caseSlugs.flatMap((slug) => {
    const caseLanguages = { fr: `${siteUrl}${casePath('fr', slug)}`, en: `${siteUrl}${casePath('en', slug)}` };
    return [
      { url: caseLanguages.en, alternates: { languages: caseLanguages } },
      { url: caseLanguages.fr, alternates: { languages: caseLanguages } },
    ];
  });
  return [
    { url: siteUrl, alternates: { languages } },
    { url: languages.fr, alternates: { languages } },
    ...cases,
  ];
}
