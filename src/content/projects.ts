// One case study page per mission. Facts come from the vault (01_Identity/cv.md and the
// sourced figures of 03_Projects/prospects/fdj-backend-node-jeux-argent-2026-12-15.md):
// never add a number that has no source there.

import { frenchSpacing, mapStrings, type Lang } from './site.ts';

type Bi = { readonly __bi: true; fr: string; en: string };

/** A text in both languages. Plain strings (tech names) are the same in both. */
const b = (fr: string, en: string): Bi => ({ __bi: true, fr, en });

type Text = string | Bi;

type Localized<T> = T extends Bi
  ? string
  : T extends readonly (infer U)[]
    ? Localized<U>[]
    : T extends object
      ? { [K in keyof T]: Localized<T[K]> }
      : T;

function isBi(value: unknown): value is Bi {
  return !!value && typeof value === 'object' && (value as Bi).__bi === true;
}

function pick<T>(value: T, lang: Lang): Localized<T> {
  if (isBi(value)) return value[lang] as Localized<T>;
  if (Array.isArray(value)) return value.map((item) => pick(item, lang)) as Localized<T>;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, pick(item, lang)]),
    ) as Localized<T>;
  }
  return value as Localized<T>;
}

export type NodeKind = 'user' | 'app' | 'service' | 'external' | 'data' | 'alert';

type DiagramSource = {
  id: string;
  title: Text;
  caption: Text;
  nodes: { id: string; x: number; y: number; label: Text; sub?: Text; kind: NodeKind }[];
  edges: { from: string; to: string; label?: Text }[];
};

type Figure = { value: Text; label: Text; source: Text };

type Shot = {
  src: string;
  width: number;
  height: number;
  kind: 'browser' | 'phone';
  alt: Text;
  caption: Text;
};

type CaseSource = {
  slug: string;
  client: string;
  logo?: string;
  period: Text;
  role: Text;
  sector: Text;
  title: Text;
  summary: Text;
  context: Text[];
  scale: Figure[];
  did: { title: Text; items: Text[] }[];
  impact: Figure[];
  diagrams: DiagramSource[];
  shots: Shot[];
  stack: string[];
};

const browser = (src: string, alt: Text, caption: Text): Shot => ({
  src,
  width: 1440,
  height: 900,
  kind: 'browser',
  alt,
  caption,
});

const phone = (src: string, width: number, height: number, alt: Text, caption: Text): Shot => ({
  src,
  width,
  height,
  kind: 'phone',
  alt,
  caption,
});

const capturedOn = (site: string) =>
  b(`${site}, capture du site public le 16/12/2026`, `${site}, public website captured on 16/12/2026`);

const sources: CaseSource[] = [
  {
    slug: 'elmut',
    client: 'Elmut',
    logo: 'elmut.svg',
    period: b('07/2025 → aujourd’hui', '07/2025 → today'),
    role: b('Freelance, Next.js / NestJS', 'Freelance, Next.js / NestJS'),
    sector: b('E-commerce, abonnement de repas pour chiens et chats', 'E-commerce, meal subscription for dogs and cats'),
    title: b(
      'Le tunnel, les paiements et les impayés d’un e-commerce par abonnement',
      'The funnel, payments and failed payments of a subscription e-commerce',
    ),
    summary: b(
      'Mission transverse sur ce qui fait tourner le business : le tunnel de souscription, les paiements Stripe, les impayés, les commandes, les vouchers et l’espace client.',
      'A cross-functional mission on what keeps the business running: the subscription funnel, Stripe payments, failed payments, orders, vouchers and the customer area.',
    ),
    context: [
      b(
        'Elmut livre des repas frais à domicile, sur abonnement. Chaque commande est un paiement qui peut échouer, un stock qui peut manquer et un prix qui peut changer.',
        'Elmut delivers fresh meals at home, on subscription. Every order is a payment that can fail, a stock that can run out and a price that can change.',
      ),
      b(
        'L’enjeu : vendre plus depuis le site sans multiplier les erreurs de facturation, et garder les abonnés quand un paiement échoue.',
        'The goal: sell more from the website without multiplying billing errors, and keep subscribers when a payment fails.',
      ),
    ],
    scale: [
      {
        value: '100 000+',
        label: b('visiteurs uniques par mois', 'unique visitors per month'),
        source: b('PostHog, pic de 138 000 en 03/2026', 'PostHog, peak of 138,000 in 03/2026'),
      },
      {
        value: '12 000+',
        label: b('visiteurs au pic journalier', 'visitors on the peak day'),
        source: b('PostHog, 12 482 le 11/02/2026', 'PostHog, 12,482 on 11/02/2026'),
      },
      {
        value: '9 600',
        label: b('commandes par mois en moyenne', 'orders per month on average'),
        source: b('BigQuery, 11/2025 à 10/2026, pic à 11 600', 'BigQuery, 11/2025 to 10/2026, peak at 11,600'),
      },
    ],
    did: [
      {
        title: b('Tunnel de souscription', 'Subscription funnel'),
        items: [
          b(
            'Parcours en plusieurs étapes : profil de l’animal, recettes, fréquence, paiement, extras.',
            'Multi-step flow: pet profile, recipes, frequency, payment, extras.',
          ),
          b('Plusieurs animaux par compte, chien et chat.', 'Several pets per account, dogs and cats.'),
          b('Simulateur de prix sur le site.', 'Price simulator on the website.'),
        ],
      },
      {
        title: b('Paiements et impayés', 'Payments and failed payments'),
        items: [
          b('Webhooks Stripe et avoirs.', 'Stripe webhooks and credit notes.'),
          b(
            'Reprise d’abonnement après un paiement raté, régularisation, états impayé et past due.',
            'Subscription recovery after a failed payment, settlement, unpaid and past due states.',
          ),
          b('Prévention des doubles paiements et des doubles commandes.', 'Double payment and double order prevention.'),
        ],
      },
      {
        title: b('Offre et catalogue', 'Offer and catalogue'),
        items: [
          b(
            'Nouvelle gamme sèche pour chien : prix, grammages, conditionnement, livraison et outils internes.',
            'New dry food range for dogs: prices, portions, packaging, delivery and internal tools.',
          ),
          b(
            'Produits additionnels dans le cycle de commande, puis leurs stocks pour ne plus facturer un produit indisponible.',
            'Add-on products in the order cycle, then their stock so an unavailable product is never billed.',
          ),
          b('Refonte des vouchers et des codes promo, ajustement tarifaire du 30/09/2026.', 'Voucher and promo code rework, price adjustment of 30/09/2026.'),
        ],
      },
      {
        title: b('Comptes, mesure et qualité', 'Accounts, tracking and quality'),
        items: [
          b('Comptes stateless, anti-abus, synchro Klaviyo, nettoyage de la base.', 'Stateless accounts, anti-abuse, Klaviyo sync, database cleanup.'),
          b('Tracking GTM, GA4, PostHog et Affilae.', 'GTM, GA4, PostHog and Affilae tracking.'),
          b(
            'Tests backend, migration oRPC, refactoring des modules NestJS, CI/CD GitHub Actions et Cloud Build.',
            'Backend tests, oRPC migration, NestJS module refactoring, GitHub Actions and Cloud Build CI/CD.',
          ),
        ],
      },
    ],
    impact: [
      {
        value: '+15 000 €',
        label: b('de chiffre d’affaires par semaine', 'of revenue per week'),
        source: b('commandes ponctuelles via le site', 'one-off orders through the website'),
      },
      {
        value: '56 000+',
        label: b('visiteurs ont composé une formule', 'visitors built a meal plan'),
        source: b('PostHog, 06 à 12/2026', 'PostHog, 06 to 12/2026'),
      },
      {
        value: '11 000+',
        label: b('estimations du simulateur de prix', 'price simulator estimates'),
        source: b('par 5 200+ visiteurs en 3 mois, PostHog', 'by 5,200+ visitors in 3 months, PostHog'),
      },
      {
        value: '170+',
        label: b('tickets Linear', 'Linear tickets'),
        source: b('dont 81 terminés, sur 9 projets (04 à 12/2026)', 'including 81 done, across 9 projects (04 to 12/2026)'),
      },
    ],
    diagrams: [
      {
        id: 'flux',
        title: b('Du visiteur à la commande payée', 'From visitor to paid order'),
        caption: b(
          'Le tunnel crée la commande, Stripe encaisse, les webhooks mettent la base à jour et un paiement raté part en reprise au lieu de perdre l’abonné.',
          'The funnel creates the order, Stripe takes the payment, webhooks update the database and a failed payment goes to recovery instead of losing the subscriber.',
        ),
        nodes: [
          { id: 'visitor', x: 120, y: 90, label: b('Visiteur', 'Visitor'), sub: b('100 000+ par mois', '100,000+ a month'), kind: 'user' },
          { id: 'wizard', x: 380, y: 90, label: b('Tunnel Next.js', 'Next.js funnel'), sub: b('profil, recettes, prix', 'profile, recipes, price'), kind: 'app' },
          { id: 'stripe', x: 380, y: 330, label: 'Stripe', sub: b('paiement, webhooks', 'payment, webhooks'), kind: 'external' },
          { id: 'tracking', x: 120, y: 330, label: 'PostHog, GA4', sub: b('mesure du tunnel', 'funnel tracking'), kind: 'external' },
          { id: 'api', x: 620, y: 210, label: 'API NestJS', sub: b('commandes, abonnements', 'orders, subscriptions'), kind: 'service' },
          { id: 'db', x: 860, y: 90, label: 'PostgreSQL, Redis', sub: b('9 600 commandes par mois', '9,600 orders a month'), kind: 'data' },
          { id: 'unpaid', x: 860, y: 330, label: b('Reprise d’impayé', 'Payment recovery'), sub: b('past due, régularisation', 'past due, settlement'), kind: 'service' },
        ],
        edges: [
          { from: 'visitor', to: 'wizard', label: b('compose', 'builds') },
          { from: 'wizard', to: 'tracking', label: b('événements', 'events') },
          { from: 'wizard', to: 'stripe', label: 'checkout' },
          { from: 'stripe', to: 'api', label: 'webhooks' },
          { from: 'api', to: 'db' },
          { from: 'api', to: 'unpaid', label: b('paiement raté', 'failed payment') },
        ],
      },
    ],
    shots: [
      browser('/projects/elmut-site.webp', b('Page d’accueil du site Elmut', 'Elmut website home page'), capturedOn('elmut.fr')),
      phone('/projects/elmut-mobile.webp', 600, 1298, b('Accueil Elmut sur mobile', 'Elmut home on mobile'), b('Accueil sur mobile', 'Home on mobile')),
      phone('/projects/elmut-wizard.webp', 600, 1298, b('Première étape du tunnel de souscription Elmut', 'First step of the Elmut subscription funnel'), b('Tunnel de souscription, étape 1', 'Subscription funnel, step 1')),
    ],
    stack: ['Next.js', 'NestJS', 'TypeScript', 'tRPC', 'oRPC', 'Stripe', 'PostgreSQL', 'Redis', 'Turborepo', 'Docker', 'Terraform', 'GitHub Actions', 'Cloud Build', 'Sentry', 'PostHog', 'Klaviyo'],
  },
  {
    slug: 'emeria',
    client: 'Emeria',
    logo: 'emeria.svg',
    period: '06/2024 → 07/2025',
    role: b('Freelance, backend Node.js / NestJS', 'Freelance, Node.js / NestJS backend'),
    sector: b('Immobilier, gestion de copropriété', 'Real estate, property management'),
    title: b(
      '7 millions de comptes vers Okta, et des factures lues par l’IA',
      '7 million accounts moved to Okta, and invoices read by AI',
    ),
    summary: b(
      'Backend de la facturation et de la gestion de copropriété : authentification Okta pour l’application mobile, synchros de données par messages, GED et lecture de factures PDF par LLM.',
      'Backend for billing and property management: Okta authentication for the mobile app, message-based data sync, document management and PDF invoice reading with LLMs.',
    ),
    context: [
      b(
        'Emeria est un leader européen des services immobiliers résidentiels et commerciaux. Ses applications comptent des millions de comptes clients.',
        'Emeria is a European leader in residential and commercial real estate services. Its apps count millions of customer accounts.',
      ),
      b(
        'L’enjeu : changer le système de connexion sans perdre un seul compte, et automatiser la saisie des factures fournisseurs.',
        'The goal: change the login system without losing a single account, and automate supplier invoice entry.',
      ),
    ],
    scale: [
      { value: '1,5 Md€', label: b('de chiffre d’affaires en 2025', 'of revenue in 2025'), source: b('emeriagroup.com, 16/12/2026', 'emeriagroup.com, 16/12/2026') },
      { value: '15 000+', label: b('collaborateurs', 'employees'), source: b('emeriagroup.com, 16/12/2026', 'emeriagroup.com, 16/12/2026') },
      { value: '7', label: b('pays en Europe', 'countries in Europe'), source: b('emeriagroup.com, 16/12/2026', 'emeriagroup.com, 16/12/2026') },
    ],
    did: [
      {
        title: b('Authentification', 'Authentication'),
        items: [
          b('Intégration de l’API Okta pour l’application mobile.', 'Okta API integration for the mobile app.'),
          b('Bascule des comptes clients existants vers Okta.', 'Existing customer accounts switched to Okta.'),
        ],
      },
      {
        title: b('Facturation et copropriété', 'Billing and property management'),
        items: [
          b('Développement et optimisation des solutions de facturation.', 'Billing solutions built and optimized.'),
          b('Fonctionnalités critiques : contrats, comptabilité et facturation.', 'Critical features: contracts, accounting and billing.'),
          b('Intégration d’une GED.', 'Document management system integration.'),
        ],
      },
      {
        title: b('Données et événements', 'Data and events'),
        items: [
          b('RabbitMQ et AWS SNS/SQS pour les synchros de données clients.', 'RabbitMQ and AWS SNS/SQS for customer data sync.'),
          b('Messaging avec Kafka, workflows Temporal, données Snowflake.', 'Kafka messaging, Temporal workflows, Snowflake data.'),
        ],
      },
      {
        title: b('IA et qualité', 'AI and quality'),
        items: [
          b('Lecture de factures PDF par LLM : OpenAI, Anthropic, Google Gemini.', 'PDF invoice reading with LLMs: OpenAI, Anthropic, Google Gemini.'),
          b('Tests end-to-end et d’intégration, feature flags.', 'End-to-end and integration tests, feature flags.'),
          b('Future Boxed pour une meilleure gestion d’erreur côté utilisateur.', 'Future Boxed for better user-facing error handling.'),
        ],
      },
    ],
    impact: [
      {
        value: '7 M',
        label: b('de comptes clients basculés vers Okta', 'customer accounts switched to Okta'),
        source: b('application mobile', 'mobile app'),
      },
      {
        value: '3',
        label: b('fournisseurs de LLM branchés', 'LLM providers plugged in'),
        source: b('OpenAI, Anthropic, Google Gemini', 'OpenAI, Anthropic, Google Gemini'),
      },
    ],
    diagrams: [
      {
        id: 'flux',
        title: b('Connexion, événements et IA', 'Login, events and AI'),
        caption: b(
          'L’application mobile se connecte par Okta, l’API publie des événements pour synchroniser les données, et les factures PDF passent par un LLM avant d’arriver dans la GED.',
          'The mobile app signs in through Okta, the API publishes events to sync data, and PDF invoices go through an LLM before landing in the document system.',
        ),
        nodes: [
          { id: 'app', x: 120, y: 90, label: b('App mobile', 'Mobile app'), sub: b('copropriétaires', 'co-owners'), kind: 'app' },
          { id: 'okta', x: 120, y: 330, label: 'Okta', sub: b('7 M de comptes', '7M accounts'), kind: 'external' },
          { id: 'api', x: 390, y: 210, label: 'API NestJS', sub: b('facturation, copropriété', 'billing, property'), kind: 'service' },
          { id: 'bus', x: 640, y: 90, label: 'RabbitMQ, Kafka', sub: 'SNS / SQS', kind: 'service' },
          { id: 'sf', x: 860, y: 90, label: 'Snowflake', sub: b('données clients', 'customer data'), kind: 'data' },
          { id: 'llm', x: 640, y: 330, label: 'LLM', sub: 'OpenAI, Anthropic, Gemini', kind: 'external' },
          { id: 'ged', x: 860, y: 330, label: b('GED', 'Documents'), sub: b('factures lues', 'invoices read'), kind: 'data' },
        ],
        edges: [
          { from: 'app', to: 'okta', label: b('connexion', 'login') },
          { from: 'okta', to: 'api', label: b('jeton', 'token') },
          { from: 'app', to: 'api' },
          { from: 'api', to: 'bus', label: b('événements', 'events') },
          { from: 'bus', to: 'sf' },
          { from: 'api', to: 'llm', label: 'PDF' },
          { from: 'llm', to: 'ged', label: b('données', 'data') },
        ],
      },
    ],
    shots: [
      browser('/projects/emeria-site.webp', b('Site du groupe Emeria', 'Emeria group website'), capturedOn('emeriagroup.com')),
    ],
    stack: ['Node.js', 'NestJS', 'TypeScript', 'React', 'tRPC', 'MongoDB', 'PostgreSQL', 'Snowflake', 'Kafka', 'RabbitMQ', 'AWS SNS/SQS', 'Temporal', 'Okta', 'OpenAI', 'Anthropic', 'Gemini', 'Cypress', 'Jest'],
  },
  {
    slug: 'planity',
    client: 'Planity',
    logo: 'planity.svg',
    period: '09/2023 → 03/2024',
    role: b('Full stack Node.js / React, paiement', 'Full stack Node.js / React, payments'),
    sector: b('Beauté et bien-être, prise de rendez-vous', 'Beauty and wellness, appointment booking'),
    title: b(
      'Le paiement d’acompte, sur une plateforme de 15 millions d’utilisateurs',
      'Deposit payments, on a platform of 15 million users',
    ),
    summary: b(
      'Conception du paiement d’acompte par Stripe Payment Link via AWS Lambda, maintenance de la plateforme de rendez-vous et optimisation SQL.',
      'Designed deposit payments with Stripe Payment Link through AWS Lambda, maintained the booking platform and optimized SQL.',
    ),
    context: [
      b(
        'Planity est le leader de la réservation beauté et bien-être en France. Un rendez-vous non honoré, c’est un créneau perdu pour le salon.',
        'Planity is the leading beauty and wellness booking platform in France. A missed appointment is a lost slot for the salon.',
      ),
      b(
        'L’enjeu : permettre aux établissements de demander un acompte à la réservation, sans casser un parcours utilisé par des millions de personnes.',
        'The goal: let businesses ask for a deposit at booking time, without breaking a flow used by millions of people.',
      ),
    ],
    scale: [
      { value: '15 M', label: b('d’utilisateurs', 'users'), source: b('plateforme Planity', 'Planity platform') },
      { value: '37 000', label: b('établissements', 'businesses'), source: b('Maddyness, 20/02/2024', 'Maddyness, 20/02/2024') },
    ],
    did: [
      {
        title: b('Paiement', 'Payments'),
        items: [
          b('Conception de l’intégration API de Stripe Payment Link via AWS Lambda.', 'Designed the Stripe Payment Link API integration through AWS Lambda.'),
          b('Paiement d’un acompte au moment de la réservation.', 'Deposit payment at booking time.'),
        ],
      },
      {
        title: b('Plateforme', 'Platform'),
        items: [
          b('Maintenance de la plateforme de gestion des rendez-vous (Firebase Functions, SQS, DynamoDB).', 'Maintenance of the appointment platform (Firebase Functions, SQS, DynamoDB).'),
          b('Optimisation de requêtes SQL pour les performances.', 'SQL query optimization for performance.'),
          b('Roadmap du squad et priorisation de la maintenance des API.', 'Squad roadmap and API maintenance priorities.'),
        ],
      },
    ],
    impact: [
      {
        value: '15 M',
        label: b('d’utilisateurs sur la plateforme', 'users on the platform'),
        source: b('Stripe Payment Link livré en production', 'Stripe Payment Link shipped to production'),
      },
    ],
    diagrams: [
      {
        id: 'flux',
        title: b('Un acompte à la réservation', 'A deposit at booking'),
        caption: b(
          'À la réservation, une fonction Lambda crée le lien de paiement Stripe. Une fois l’acompte payé, le rendez-vous est confirmé.',
          'At booking time, a Lambda function creates the Stripe payment link. Once the deposit is paid, the appointment is confirmed.',
        ),
        nodes: [
          { id: 'client', x: 120, y: 90, label: 'Client', sub: b('réserve un soin', 'books a service'), kind: 'user' },
          { id: 'planity', x: 390, y: 90, label: 'Planity', sub: b('15 M d’utilisateurs', '15M users'), kind: 'app' },
          { id: 'lambda', x: 390, y: 330, label: 'AWS Lambda', sub: b('crée le lien', 'creates the link'), kind: 'service' },
          { id: 'stripe', x: 640, y: 330, label: 'Stripe', sub: 'Payment Link', kind: 'external' },
          { id: 'booking', x: 640, y: 90, label: b('Rendez-vous', 'Appointment'), sub: b('acompte payé', 'deposit paid'), kind: 'service' },
          { id: 'db', x: 860, y: 210, label: 'PostgreSQL', sub: 'DynamoDB', kind: 'data' },
        ],
        edges: [
          { from: 'client', to: 'planity' },
          { from: 'planity', to: 'lambda', label: b('acompte', 'deposit') },
          { from: 'lambda', to: 'stripe' },
          { from: 'stripe', to: 'booking', label: b('payé', 'paid') },
          { from: 'booking', to: 'db' },
        ],
      },
    ],
    shots: [
      browser('/projects/planity-site.webp', b('Page d’accueil de Planity', 'Planity home page'), capturedOn('planity.com')),
      phone('/projects/planity-mobile.webp', 600, 1298, b('Planity sur mobile', 'Planity on mobile'), b('Accueil sur mobile', 'Home on mobile')),
    ],
    stack: ['Node.js', 'React', 'AWS Lambda', 'S3', 'EC2', 'SQS', 'Firebase Functions', 'Stripe', 'Elasticsearch', 'PostgreSQL', 'DynamoDB', 'Jest'],
  },
  {
    slug: 'bolk',
    client: 'Bolk',
    logo: 'bolk.png',
    period: '01/2023 → 07/2023',
    role: b('Lead développeur Node.js / Vue.js', 'Lead developer, Node.js / Vue.js'),
    sector: b('Foodtech, distributeurs robotisés', 'Foodtech, robotic vending machines'),
    title: b(
      '9 distributeurs robotisés pilotés en temps réel',
      '9 robotic vending machines driven in real time',
    ),
    summary: b(
      'Lead technique d’une flotte de distributeurs de repas pour la restauration d’entreprise : temps réel, performance, alertes et back-office.',
      'Tech lead for a fleet of meal vending machines for corporate catering: real time, performance, alerts and back-office.',
    ),
    context: [
      b(
        'Les distributeurs Bolk servent jusqu’à 60 repas par jour et proposent jusqu’à 300 recettes par machine. Une machine lente ou bloquée, ce sont des salariés sans déjeuner.',
        'Bolk machines serve up to 60 meals a day and offer up to 300 recipes per machine. A slow or stuck machine means employees without lunch.',
      ),
      b(
        'L’enjeu : servir plus vite, prévenir avant la panne et convaincre de grands comptes d’installer des machines.',
        'The goal: serve faster, warn before failure and convince large accounts to install machines.',
      ),
    ],
    scale: [
      { value: '9', label: b('systèmes embarqués en temps réel', 'real-time embedded systems'), source: 'Socket.IO' },
      { value: '60', label: b('repas par jour et par machine, au maximum', 'meals a day per machine, at most'), source: b('distributeur Bolk', 'Bolk machine') },
      { value: '300', label: b('recettes par machine', 'recipes per machine'), source: b('distributeur Bolk', 'Bolk machine') },
    ],
    did: [
      {
        title: b('Temps réel et performance', 'Real time and performance'),
        items: [
          b('Gestion du parc software sur 9 systèmes embarqués, en temps réel via Socket.IO.', 'Software fleet management on 9 embedded systems, in real time with Socket.IO.'),
          b('Analyse et amélioration des performances : cache, agrégation, traitements asynchrones.', 'Performance analysis and improvement: caching, aggregation, asynchronous processing.'),
        ],
      },
      {
        title: b('Produit et équipe', 'Product and team'),
        items: [
          b('Algorithme de subvention des repas pour les salariés des clients B2B.', 'Meal subsidy algorithm for employees of B2B clients.'),
          b('Roadmap technique.', 'Technical roadmap.'),
          b('Système de droits sur le back-office.', 'Back-office permission system.'),
        ],
      },
    ],
    impact: [
      {
        value: '+25 %',
        label: b('de performance sur les distributeurs', 'performance on the machines'),
        source: b('traitements asynchrones, plats servis plus vite', 'asynchronous processing, meals served faster'),
      },
      {
        value: '2',
        label: b('contrats grands comptes débloqués', 'large account contracts unlocked'),
        source: b('TF1 et Le Méridien', 'TF1 and Le Méridien'),
      },
      {
        value: b('Alertes', 'Alerts'),
        label: b('Slack et mail', 'Slack and email'),
        source: b('changements de température et blocages machine', 'temperature changes and machine jams'),
      },
    ],
    diagrams: [
      {
        id: 'flux',
        title: b('Une flotte de machines en temps réel', 'A fleet of machines in real time'),
        caption: b(
          'Le back-office passe par l’API, les traitements lourds partent en asynchrone et chaque machine reste connectée par Socket.IO. Une température anormale déclenche une alerte.',
          'The back-office goes through the API, heavy work runs asynchronously and every machine stays connected with Socket.IO. An abnormal temperature triggers an alert.',
        ),
        nodes: [
          { id: 'bo', x: 120, y: 210, label: 'Back-office', sub: b('Vue.js, droits', 'Vue.js, permissions'), kind: 'app' },
          { id: 'api', x: 370, y: 210, label: 'API Node.js', sub: b('cache, agrégation', 'cache, aggregation'), kind: 'service' },
          { id: 'async', x: 610, y: 210, label: b('Asynchrone', 'Async jobs'), sub: b('+25 % de performance', '+25% performance'), kind: 'service' },
          { id: 'm1', x: 860, y: 70, label: 'Machine 1', sub: 'Socket.IO', kind: 'app' },
          { id: 'm2', x: 860, y: 210, label: 'Machine 2', sub: 'Socket.IO', kind: 'app' },
          { id: 'm9', x: 860, y: 350, label: 'Machine 9', sub: 'Socket.IO', kind: 'app' },
          { id: 'alert', x: 610, y: 370, label: b('Alertes', 'Alerts'), sub: 'Slack, mail', kind: 'alert' },
        ],
        edges: [
          { from: 'bo', to: 'api' },
          { from: 'api', to: 'async' },
          { from: 'async', to: 'm1' },
          { from: 'async', to: 'm2' },
          { from: 'async', to: 'm9' },
          { from: 'm9', to: 'alert', label: b('température', 'temperature') },
        ],
      },
    ],
    shots: [],
    stack: ['Node.js', 'Express', 'TypeScript', 'Socket.IO', 'Vue.js', 'PostgreSQL', 'Grafana', 'Jest', 'Cucumber', 'Docker', 'AWS EC2', 'S3'],
  },
  {
    slug: 'celaneo',
    client: 'Celaneo',
    period: '11/2019 → 12/2022',
    role: b('Full stack Node.js / NestJS / React, via Celaneo', 'Full stack Node.js / NestJS / React, through Celaneo'),
    sector: b('Média, fintech et restauration', 'Media, fintech and restaurants'),
    title: b(
      'France Télévisions, Spaycial et TheFork : trois produits, un même socle backend',
      'France Télévisions, Spaycial and TheFork: three products, one backend craft',
    ),
    summary: b(
      'Trois ans de missions pour les clients de Celaneo : une connexion commune pour les apps de France Télévisions, des points de fidélité synchronisés depuis les banques pour Spaycial, et la gestion des disponibilités des restaurants pour TheFork.',
      'Three years of missions for Celaneo’s clients: a shared login for the France Télévisions apps, loyalty points synced from banks for Spaycial, and restaurant availability management for TheFork.',
    ),
    context: [
      b(
        'Trois clients, trois métiers, une même façon de travailler : back for front en Express et NestJS, tests unitaires et d’intégration, code review, principes SOLID.',
        'Three clients, three businesses, one way of working: back for front in Express and NestJS, unit and integration tests, code review, SOLID principles.',
      ),
      b(
        'J’ai aussi conçu les architectures techniques, sur AWS comme sur des serveurs on-site.',
        'I also designed the technical architectures, on AWS as well as on on-site servers.',
      ),
    ],
    scale: [
      { value: '510 000', label: b('utilisateurs actifs par mois sur Okoo', 'monthly active users on Okoo'), source: b('francetvpro.fr, 2020 à 2021', 'francetvpro.fr, 2020 to 2021') },
      { value: '1,5 M', label: b('visiteurs uniques par mois sur Lumni', 'unique visitors a month on Lumni'), source: b('francetvpro.fr, 2021 à 2022', 'francetvpro.fr, 2021 to 2022') },
      { value: '55 000+', label: b('restaurants sur TheFork', 'restaurants on TheFork'), source: b('dans 11 pays', 'in 11 countries') },
    ],
    did: [
      {
        title: 'France Télévisions',
        items: [
          b('Interface de connexion commune aux apps Okoo, Slash, France TV et Lumni, via l’API Gigya.', 'Shared login interface for the Okoo, Slash, France TV and Lumni apps, through the Gigya API.'),
          b('Messaging avec Kafka.', 'Kafka messaging.'),
        ],
      },
      {
        title: 'Spaycial',
        items: [
          b('Intégration d’API DSP2 sur plusieurs banques : BNP, Swedbank, Fintecture.', 'PSD2 API integration across several banks: BNP, Swedbank, Fintecture.'),
          b('Analyse et amélioration des performances de la synchro.', 'Sync performance analysis and improvement.'),
        ],
      },
      {
        title: 'TheFork',
        items: [
          b('Système de gestion des réservations et des disponibilités pour les restaurants.', 'Booking and availability management for restaurants.'),
        ],
      },
    ],
    impact: [
      {
        value: '4 apps',
        label: b('une seule connexion', 'one single login'),
        source: 'Okoo, Slash, France TV, Lumni',
      },
      {
        value: '3',
        label: b('sources bancaires synchronisées', 'banking sources synced'),
        source: b('les clients Westfield reçoivent leurs points automatiquement', 'Westfield customers receive their points automatically'),
      },
      {
        value: '3 ans',
        label: b('chez trois clients', 'across three clients'),
        source: '11/2019 → 12/2022',
      },
    ],
    diagrams: [
      {
        id: 'france-tv',
        title: b('France Télévisions : une connexion pour quatre apps', 'France Télévisions: one login for four apps'),
        caption: b(
          'Les quatre applications passent par la même couche back for front, qui parle à Gigya. Un compte, partout.',
          'The four apps go through the same back for front layer, which talks to Gigya. One account, everywhere.',
        ),
        nodes: [
          { id: 'okoo', x: 120, y: 50, label: 'Okoo', sub: b('enfants', 'kids'), kind: 'app' },
          { id: 'slash', x: 120, y: 160, label: 'Slash', sub: b('jeunes adultes', 'young adults'), kind: 'app' },
          { id: 'ftv', x: 120, y: 270, label: 'France TV', sub: 'france.tv', kind: 'app' },
          { id: 'lumni', x: 120, y: 380, label: 'Lumni', sub: b('éducation', 'education'), kind: 'app' },
          { id: 'bff', x: 470, y: 215, label: 'Back for front', sub: b('connexion commune', 'shared login'), kind: 'service' },
          { id: 'gigya', x: 820, y: 215, label: 'Gigya', sub: b('comptes', 'accounts'), kind: 'external' },
        ],
        edges: [
          { from: 'okoo', to: 'bff' },
          { from: 'slash', to: 'bff' },
          { from: 'ftv', to: 'bff' },
          { from: 'lumni', to: 'bff' },
          { from: 'bff', to: 'gigya', label: 'API' },
        ],
      },
      {
        id: 'spaycial',
        title: b('Spaycial : des achats aux points de fidélité', 'Spaycial: from purchases to loyalty points'),
        caption: b(
          'Les transactions arrivent des banques par les API DSP2, la synchro calcule les points et les clients de Westfield les reçoivent sans rien faire.',
          'Transactions come from the banks through PSD2 APIs, the sync computes the points and Westfield customers receive them without doing anything.',
        ),
        nodes: [
          { id: 'bnp', x: 120, y: 70, label: 'BNP', sub: 'DSP2', kind: 'external' },
          { id: 'swed', x: 120, y: 215, label: 'Swedbank', sub: 'DSP2', kind: 'external' },
          { id: 'fint', x: 120, y: 360, label: 'Fintecture', sub: 'DSP2', kind: 'external' },
          { id: 'sync', x: 430, y: 215, label: b('Synchro', 'Sync'), sub: b('transactions', 'transactions'), kind: 'service' },
          { id: 'points', x: 650, y: 215, label: b('Points', 'Points'), sub: b('fidélité', 'loyalty'), kind: 'data' },
          { id: 'west', x: 860, y: 215, label: b('Clients', 'Customers'), sub: 'Westfield', kind: 'user' },
        ],
        edges: [
          { from: 'bnp', to: 'sync' },
          { from: 'swed', to: 'sync' },
          { from: 'fint', to: 'sync' },
          { from: 'sync', to: 'points' },
          { from: 'points', to: 'west' },
        ],
      },
      {
        id: 'thefork',
        title: b('TheFork : les disponibilités des restaurants', 'TheFork: restaurant availability'),
        caption: b(
          'Le restaurant définit son service, l’API en déduit les créneaux libres, et le client réserve sur TheFork.',
          'The restaurant sets up its service, the API works out the free slots, and the customer books on TheFork.',
        ),
        nodes: [
          { id: 'resto', x: 120, y: 215, label: 'Restaurant', sub: b('service, tables', 'service, tables'), kind: 'user' },
          { id: 'api', x: 370, y: 215, label: b('API disponibilités', 'Availability API'), sub: 'Node.js', kind: 'service' },
          { id: 'tf', x: 620, y: 215, label: 'TheFork', sub: b('55 000+ restaurants', '55,000+ restaurants'), kind: 'app' },
          { id: 'diner', x: 860, y: 215, label: 'Client', sub: b('réserve', 'books'), kind: 'user' },
        ],
        edges: [
          { from: 'resto', to: 'api' },
          { from: 'api', to: 'tf', label: b('créneaux', 'slots') },
          { from: 'tf', to: 'diner' },
        ],
      },
    ],
    shots: [
      browser('/projects/francetv-site.webp', b('Page d’accueil de france.tv', 'france.tv home page'), capturedOn('france.tv')),
      browser('/projects/okoo-site.webp', b('Espace enfants de france.tv', 'france.tv kids area'), capturedOn('france.tv/enfants')),
      browser('/projects/lumni-site.webp', b('Page d’accueil de Lumni', 'Lumni home page'), capturedOn('lumni.fr')),
    ],
    stack: ['Node.js', 'Express', 'Koa', 'NestJS', 'React', 'TypeScript', 'MongoDB', 'PostgreSQL', 'MySQL', 'Elasticsearch', 'Kafka', 'RabbitMQ', 'Redis', 'AWS', 'Jest', 'Mocha', 'Cucumber', 'Stryker', 'Kibana', 'Grafana', 'Jenkins', 'Docker'],
  },
  {
    slug: 'mokouran',
    client: 'MoKouran',
    logo: 'ceb.png',
    period: '07/2017 → 10/2019',
    role: b('Full stack Node.js / React / Angular, via Agileum', 'Full stack Node.js / React / Angular, through Agileum'),
    sector: b('Énergie, île Maurice', 'Energy, Mauritius'),
    title: b(
      'MoKouran, l’application de la compagnie d’électricité de l’île Maurice',
      'MoKouran, the app of the Mauritius electricity company',
    ),
    summary: b(
      'Développement et mise en production de MoKouran pour la CEB, cinq back-offices, une application de caisse pour les restaurants et la CI/CD qui va avec.',
      'Built and shipped MoKouran for the CEB, five back-offices, a point of sale app for restaurants and the CI/CD behind them.',
    ),
    context: [
      b(
        'La CEB (Central Electricity Board) fournit l’électricité de l’île Maurice. MoKouran permet aux abonnés de suivre leur consommation, leurs relevés et de payer leurs factures.',
        'The CEB (Central Electricity Board) supplies electricity to Mauritius. MoKouran lets customers follow their consumption and meter readings and pay their bills.',
      ),
      b(
        'L’enjeu : une application conçue de zéro, utilisée par le grand public, branchée sur les systèmes existants de la compagnie.',
        'The goal: an app designed from scratch, used by the general public, plugged into the company’s existing systems.',
      ),
    ],
    scale: [
      { value: '470 000', label: b('abonnés environ', 'customers, roughly'), source: b('CEB, chiffres CEIC', 'CEB, CEIC figures') },
    ],
    did: [
      {
        title: 'MoKouran',
        items: [
          b('Développement et mise en production de l’application pour la CEB.', 'Built and shipped the app for the CEB.'),
          b('Back-offices de gestion en Angular et Node.js.', 'Management back-offices in Angular and Node.js.'),
        ],
      },
      {
        title: b('Autres projets Agileum', 'Other Agileum projects'),
        items: [
          b('Application de caisse (POS) pour les restaurants, intégrée à Simphony Oracle.', 'Point of sale app for restaurants, integrated with Oracle Simphony.'),
          b('Intégration de l’API Twilio pour les SMS.', 'Twilio API integration for SMS.'),
          b('CI/CD avec Jenkins et Docker, déploiement sur EC2 et S3.', 'CI/CD with Jenkins and Docker, deployment to EC2 and S3.'),
        ],
      },
    ],
    impact: [
      {
        value: '50 000+',
        label: b('téléchargements sur le Play Store', 'downloads on the Play Store'),
        source: b('MoKouran, conçue de zéro', 'MoKouran, built from scratch'),
      },
      { value: '5', label: b('back-offices développés', 'back-offices built'), source: 'Angular, Node.js' },
      { value: '1', label: b('application de caisse', 'point of sale app'), source: b('intégrée à Simphony Oracle', 'integrated with Oracle Simphony') },
    ],
    diagrams: [
      {
        id: 'flux',
        title: b('De l’application aux systèmes de la CEB', 'From the app to the CEB systems'),
        caption: b(
          'L’application et les back-offices passent par la même API Node.js, qui parle aux systèmes de la compagnie. Jenkins et Docker livrent chaque version.',
          'The app and the back-offices go through the same Node.js API, which talks to the company systems. Jenkins and Docker ship every release.',
        ),
        nodes: [
          { id: 'app', x: 120, y: 110, label: 'MoKouran', sub: 'Android, iOS', kind: 'app' },
          { id: 'bo', x: 120, y: 330, label: b('5 back-offices', '5 back-offices'), sub: 'Angular', kind: 'app' },
          { id: 'api', x: 440, y: 220, label: 'API Node.js', sub: 'Loopback, Express', kind: 'service' },
          { id: 'ceb', x: 800, y: 110, label: b('Systèmes CEB', 'CEB systems'), sub: b('relevés, factures', 'readings, bills'), kind: 'external' },
          { id: 'ci', x: 800, y: 330, label: 'Jenkins, Docker', sub: 'EC2, S3', kind: 'service' },
        ],
        edges: [
          { from: 'app', to: 'api' },
          { from: 'bo', to: 'api' },
          { from: 'api', to: 'ceb', label: 'Oracle' },
          { from: 'ci', to: 'api', label: b('déploie', 'deploys') },
        ],
      },
    ],
    shots: [
      phone('/projects/mokouran-splash.webp', 479, 955, b('Écran d’accueil de MoKouran', 'MoKouran welcome screen'), b('Écran d’accueil', 'Welcome screen')),
      phone('/projects/mokouran-register.webp', 472, 956, b('Inscription dans MoKouran', 'MoKouran sign up'), b('Inscription', 'Sign up')),
      phone('/projects/mokouran-dashboard.webp', 471, 900, b('Tableau de bord de MoKouran', 'MoKouran dashboard'), b('Tableau de bord, consommation et paiement', 'Dashboard, consumption and payment')),
    ],
    stack: ['Node.js', 'Express', 'Loopback', 'React', 'Angular', 'PostgreSQL', 'MongoDB', 'MySQL', 'Oracle', 'Twilio', 'Mocha', 'Jest', 'Docker', 'Jenkins', 'AWS EC2', 'S3', 'OVH'],
  },
];

export type CaseStudy = Localized<CaseSource>;
export type Diagram = Localized<DiagramSource>;

/** Screenshot credit for the MoKouran images, taken from the CEB public user manual. */
export const mokouranSource = 'https://ceb.mu/news/2020-03-25/guidelines-for-accessing-ceb-mobile-application-mokouran';

export const caseSlugs = sources.map((source) => source.slug);

const cache: Partial<Record<Lang, CaseStudy[]>> = {};

export function getCases(lang: Lang): CaseStudy[] {
  if (!cache[lang]) {
    const picked = pick(sources, lang) as CaseStudy[];
    cache[lang] = lang === 'fr' ? mapStrings(picked, frenchSpacing) : picked;
  }
  return cache[lang];
}

export function getCase(lang: Lang, slug: string): CaseStudy | undefined {
  return getCases(lang).find((item) => item.slug === slug);
}

/** Path of a case study page: English at the root (/projects), French under /fr/projets. */
export function casePath(lang: Lang, slug: string, hash?: string): string {
  const base = lang === 'fr' ? `/fr/projets/${slug}` : `/projects/${slug}`;
  return hash ? `${base}#${hash}` : base;
}

const homeCards: Record<string, [string, string?]> = {
  elmut: ['elmut'],
  emeria: ['emeria'],
  planity: ['planity'],
  bolk: ['bolk'],
  'france-tv': ['celaneo', 'france-tv'],
  spaycial: ['celaneo', 'spaycial'],
  mokouran: ['mokouran'],
};

/** Case study page behind a card of the home page, by the card id. */
export function homeCardHref(lang: Lang, id: string): string {
  const [slug, hash] = homeCards[id] ?? [id];
  return casePath(lang, slug, hash);
}

export const caseLabels = {
  fr: {
    back: 'Tous les projets',
    context: 'Le contexte',
    scale: 'L’échelle',
    did: 'Ce que j’ai fait',
    impact: 'L’impact',
    architecture: 'Comment ça marche',
    gallery: 'En images',
    stack: 'Stack',
    period: 'Période',
    role: 'Rôle',
    sector: 'Secteur',
    next: 'Projet suivant',
    previous: 'Projet précédent',
    cta: 'Un projet du même genre ?',
    ctaText: 'Parlons de votre produit, de ce qui coince et de ce qu’il faudrait mesurer.',
    ctaButton: 'Réserver un appel',
    sourceLabel: 'Source',
    diagramHint: 'Schéma simplifié, les flux sont animés',
    mokouranCredit: 'Captures tirées du guide utilisateur public de la CEB',
    seeCase: 'Voir le projet',
  },
  en: {
    back: 'All projects',
    context: 'Context',
    scale: 'Scale',
    did: 'What I did',
    impact: 'Impact',
    architecture: 'How it works',
    gallery: 'Screens',
    stack: 'Stack',
    period: 'Period',
    role: 'Role',
    sector: 'Sector',
    next: 'Next project',
    previous: 'Previous project',
    cta: 'A similar project?',
    ctaText: 'Let’s talk about your product, what gets stuck and what should be measured.',
    ctaButton: 'Book a call',
    sourceLabel: 'Source',
    diagramHint: 'Simplified diagram, the flows are animated',
    mokouranCredit: 'Screens taken from the CEB public user guide',
    seeCase: 'See the project',
  },
} as const;

export function getCaseLabels(lang: Lang) {
  return lang === 'fr' ? mapStrings(caseLabels.fr, frenchSpacing) : caseLabels.en;
}
