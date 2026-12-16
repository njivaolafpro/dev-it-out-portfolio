import type { MetadataRoute } from 'next';
import { casePath, caseSlugs } from '@/content/projects';
import { siteUrl } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { fr: siteUrl, en: `${siteUrl}/en` };
  const cases = caseSlugs.flatMap((slug) => {
    const caseLanguages = { fr: `${siteUrl}${casePath('fr', slug)}`, en: `${siteUrl}${casePath('en', slug)}` };
    return [
      { url: caseLanguages.fr, alternates: { languages: caseLanguages } },
      { url: caseLanguages.en, alternates: { languages: caseLanguages } },
    ];
  });
  return [
    { url: siteUrl, alternates: { languages } },
    { url: `${siteUrl}/en`, alternates: { languages } },
    ...cases,
  ];
}
