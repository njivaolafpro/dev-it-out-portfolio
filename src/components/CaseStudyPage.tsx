import Image from 'next/image';
import { casePath, getCaseLabels, getCases, mokouranSource, type CaseStudy } from '@/content/projects';
import { clients, links, type Lang } from '@/content/site';
import { CountUp } from './CountUp';
import { Diagram } from './Diagram';
import { GoldSweep, Sparkle } from './Decor';
import { ArrowIcon, CalendarIcon } from './Icons';

function pad(index: number) {
  return String(index + 1).padStart(2, '0');
}

function Logo({ file, name }: { file?: string; name: string }) {
  const client = clients.find((item) => item.file === file);
  if (!file || !client) return <span className="case-wordmark">{name}</span>;
  return (
    <span
      className="case-logo"
      role="img"
      aria-label={name}
      style={
        {
          '--logo': `url(/logos/${file})`,
          '--ratio': client.ratio,
        } as React.CSSProperties
      }
    />
  );
}

function Shot({ shot, index }: { shot: CaseStudy['shots'][number]; index: number }) {
  if (shot.kind === 'phone') {
    return (
      <figure className="shot shot-phone reveal" style={{ '--i': index } as React.CSSProperties}>
        <div className="phone-frame">
          <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 820px) 60vw, 280px" />
        </div>
        <figcaption>{shot.caption}</figcaption>
      </figure>
    );
  }
  const host = shot.caption.split(',')[0];
  return (
    <figure className="shot shot-browser reveal" style={{ '--i': index } as React.CSSProperties}>
      <div className="browser-frame">
        <div className="browser-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>{host}</span>
        </div>
        <div className="browser-view">
          <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 820px) 92vw, 860px" />
        </div>
      </div>
      <figcaption>{shot.caption}</figcaption>
    </figure>
  );
}

export function CaseStudyPage({ lang, slug }: { lang: Lang; slug: string }) {
  const cases = getCases(lang);
  const index = cases.findIndex((item) => item.slug === slug);
  const study = cases[index];
  const t = getCaseLabels(lang);
  const otherLang: Lang = lang === 'fr' ? 'en' : 'fr';
  const home = lang === 'fr' ? '/' : '/en';
  const previous = cases[(index - 1 + cases.length) % cases.length];
  const next = cases[(index + 1) % cases.length];
  const legend =
    lang === 'fr'
      ? { service: 'Mon code', external: 'Service tiers', data: 'Données', app: 'App, utilisateur', user: 'Utilisateur', alert: 'Alerte' }
      : { service: 'My code', external: 'Third party', data: 'Data', app: 'App, user', user: 'User', alert: 'Alert' };
  const phones = study.shots.filter((shot) => shot.kind === 'phone');
  const browsers = study.shots.filter((shot) => shot.kind === 'browser');
  const lead = study.impact[0];

  return (
    <>
      <a className="skip" href="#contenu">
        {lang === 'fr' ? 'Aller au contenu' : 'Skip to content'}
      </a>
      <span className="progress" aria-hidden="true" />

      <header className="top">
        <div className="top-inner">
          <a className="brand" href={home}>
            <span className="monogram" aria-hidden="true">
              <span>O</span>
              <span>R</span>
            </span>
            <span className="brand-lines">
              <span>Olaf Ranaivoson</span>
              <span>{lang === 'fr' ? 'Développeur freelance' : 'Freelance developer'}</span>
            </span>
          </a>
          <a className="case-back" href={`${home}#projets`}>
            <ArrowIcon />
            {t.back}
          </a>
          <a className="lang-switch" href={casePath(otherLang, slug)} hrefLang={otherLang}>
            {otherLang}
          </a>
        </div>
      </header>

      <div className="page case">
        <main id="contenu">
          <section className="case-hero">
            <div className="case-hero-text">
              <p className="case-kicker">
                <span>
                  {pad(index)} / {pad(cases.length - 1)}
                </span>
                <i />
                <span>{study.sector}</span>
              </p>
              <Logo file={study.logo} name={study.client} />
              <h1>{study.title}</h1>
              <p className="case-summary">{study.summary}</p>
              <dl className="case-meta">
                <div>
                  <dt>{t.period}</dt>
                  <dd>{study.period}</dd>
                </div>
                <div>
                  <dt>{t.role}</dt>
                  <dd>{study.role}</dd>
                </div>
              </dl>
            </div>
            <aside className="case-lead panel" aria-label={t.impact}>
              <GoldSweep className="case-lead-sweep" />
              <Sparkle size={22} className="case-lead-spark" />
              <CountUp value={lead.value} className="case-lead-figure" />
              <p className="case-lead-label">{lead.label}</p>
              <p className="case-lead-source">{lead.source}</p>
            </aside>
          </section>

          <section className="case-scale" aria-label={t.scale}>
            {study.scale.map((figure) => (
              <div key={figure.label} className="case-scale-item reveal">
                <CountUp value={figure.value} className="case-scale-figure" />
                <p>{figure.label}</p>
                <small>{figure.source}</small>
              </div>
            ))}
          </section>

          <section className="case-block" aria-labelledby="contexte">
            <h2 id="contexte" className="case-label">
              <span>01</span>
              {t.context}
            </h2>
            <div className="case-context">
              {study.context.map((paragraph) => (
                <p key={paragraph} className="reveal">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          <section className="case-block" aria-labelledby="schema">
            <h2 id="schema" className="case-label">
              <span>02</span>
              {t.architecture}
            </h2>
            <div className="case-diagrams">
              {study.diagrams.map((diagram) => (
                <Diagram key={diagram.id} diagram={diagram} legend={legend} hint={t.diagramHint} />
              ))}
            </div>
          </section>

          <section className="case-block" aria-labelledby="realisations">
            <h2 id="realisations" className="case-label">
              <span>03</span>
              {t.did}
            </h2>
            <div className="case-did">
              {study.did.map((group, groupIndex) => (
                <article key={group.title} className="case-did-group reveal">
                  <header>
                    <span>{pad(groupIndex)}</span>
                    <h3>{group.title}</h3>
                  </header>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="case-block" aria-labelledby="impact">
            <h2 id="impact" className="case-label">
              <span>04</span>
              {t.impact}
            </h2>
            <ul className="case-impact">
              {study.impact.map((figure) => (
                <li key={figure.label} className="reveal">
                  <CountUp value={figure.value} className="case-impact-figure" />
                  <p>{figure.label}</p>
                  <small>{figure.source}</small>
                </li>
              ))}
            </ul>
          </section>

          {study.shots.length ? (
            <section className="case-block" aria-labelledby="images">
              <h2 id="images" className="case-label">
                <span>05</span>
                {t.gallery}
              </h2>
              <div className="case-gallery">
                {browsers.map((shot, shotIndex) => (
                  <Shot key={shot.src} shot={shot} index={shotIndex} />
                ))}
                {phones.length ? (
                  <div className="case-phones">
                    {phones.map((shot, shotIndex) => (
                      <Shot key={shot.src} shot={shot} index={shotIndex} />
                    ))}
                  </div>
                ) : null}
                {slug === 'mokouran' ? (
                  <p className="case-credit">
                    <a href={mokouranSource} target="_blank" rel="noopener noreferrer">
                      {t.mokouranCredit}
                    </a>
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}

          <section className="case-block" aria-labelledby="stack">
            <h2 id="stack" className="case-label">
              <span>{study.shots.length ? '06' : '05'}</span>
              {t.stack}
            </h2>
            <ul className="case-stack">
              {study.stack.map((tool, toolIndex) => (
                <li key={tool} style={{ '--i': toolIndex } as React.CSSProperties}>
                  {tool}
                </li>
              ))}
            </ul>
          </section>

          <nav className="case-nav" aria-label={lang === 'fr' ? 'Autres projets' : 'Other projects'}>
            <a href={casePath(lang, previous.slug)} className="case-nav-link case-nav-prev">
              <small>{t.previous}</small>
              <strong>{previous.client}</strong>
              <span>{previous.sector}</span>
            </a>
            <a href={casePath(lang, next.slug)} className="case-nav-link case-nav-next">
              <small>{t.next}</small>
              <strong>{next.client}</strong>
              <span>{next.sector}</span>
            </a>
          </nav>

          <section className="panel contact case-cta" aria-labelledby="case-cta-title">
            <GoldSweep className="contact-sweep" />
            <Sparkle size={30} className="contact-flare" />
            <div className="contact-call">
              <h2 id="case-cta-title">
                <span>{t.cta}</span>
              </h2>
              <p>{t.ctaText}</p>
              <a href={links.calendly} className="button button-solid" target="_blank" rel="noopener noreferrer">
                <CalendarIcon />
                {t.ctaButton}
              </a>
            </div>
          </section>
        </main>

        <footer className="bottom">
          © 2026 Olaf Ranaivoson
        </footer>
      </div>
    </>
  );
}
