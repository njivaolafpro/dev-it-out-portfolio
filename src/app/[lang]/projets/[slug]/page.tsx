import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseStudyPage } from '@/components/CaseStudyPage';
import { casePath, caseSlugs, getCase } from '@/content/projects';
import { isLang } from '@/content/site';

type Params = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return caseSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const study = getCase(lang, slug);
  if (!study) return {};
  const separator = lang === 'fr' ? '\u00a0: ' : ': ';
  return {
    title: `${study.client}${separator}${study.title} | Olaf Ranaivoson`,
    description: study.summary,
    alternates: {
      canonical: casePath(lang, slug),
      languages: { fr: casePath('fr', slug), en: casePath('en', slug), 'x-default': casePath('fr', slug) },
    },
    openGraph: { title: study.title, description: study.summary, url: casePath(lang, slug) },
  };
}

export default async function Page({ params }: Params) {
  const { lang, slug } = await params;
  if (!isLang(lang) || !getCase(lang, slug)) notFound();
  return <CaseStudyPage lang={lang} slug={slug} />;
}
