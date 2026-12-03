export interface Benefit {
  title: string;
  text: string;
}

export interface Plan {
  id: 'starter';
  name: string;
  price: number;
  currency: 'USD';
  period: 'month';
  features: string[];
}

export const hero = {
  eyebrow: 'For Shopify store owners',
  headline: 'Sell in 30 languages by Friday',
  lead: 'Versalo translates your whole Shopify store into 30 languages in one click: products, collections, checkout and order emails. No developers and no copy-paste.',
  primaryCta: 'Start free trial',
  secondaryCta: 'See pricing',
  languages: ['English', 'Deutsch', 'Français', 'Español', 'Italiano', '日本語', 'Português', 'Nederlands', '한국어', 'Polski', 'Svenska', '+19 more'],
};

export const benefits: { title: string; items: Benefit[] } = {
  title: 'Why store owners pick Versalo',
  items: [
    {
      title: 'Your whole store, one click',
      text: 'Products, variants, collections, checkout, notifications and your theme text are translated together. New products are translated as soon as you add them.',
    },
    {
      title: 'Found on Google in every language',
      text: 'Each language gets its own URL, translated titles and meta descriptions, and correct hreflang tags, so shoppers abroad find the right version of your store.',
    },
    {
      title: 'You keep the last word',
      text: 'Fix any sentence in a visual editor, lock brand names with a glossary, and see exactly what shoppers see before you switch a language on.',
    },
  ],
};

export const starterPlan: Plan = {
  id: 'starter',
  name: 'Starter',
  price: 19,
  currency: 'USD',
  period: 'month',
  features: [
    'All 30 languages',
    'Products, checkout and emails translated',
    'SEO: translated URLs, meta and hreflang',
    'Visual editor and glossary',
    'Email support',
  ],
};

export const pricing = {
  title: 'Simple pricing',
  subtitle: 'One plan to get started. Cancel any time.',
  cta: 'Start free trial',
};

export const signup = {
  title: 'Start your free trial',
  subtitle: 'Tell us where to send your setup link.',
  submit: 'Start free trial',
  fine: 'Starter plan, $19/month after the trial.',
  successTitle: "You're in!",
};

export const footer = '© 2026 Versalo, a fictional product made for a test task.';
