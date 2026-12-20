// Page copy and data live in JSON files in src/data/content/, which the
// CMS (Pages CMS, configured in .pages.yml) edits. This file loads them and
// gives the components the same names and types as before.
//
// STILL TO CONFIRM: see "Still to confirm" in README.md.

import settings from './content/settings.json';
import heroData from './content/hero.json';
import problemData from './content/problem.json';
import howItWorksData from './content/how-it-works.json';
import { withHowItWorksDefaults } from '../lib/content-defaults';
import servicesData from './content/services.json';
import pricingData from './content/pricing.json';
import audiencesData from './content/audiences.json';
import faqData from './content/faq.json';
import finalCtaData from './content/final-cta.json';
import controlData from './content/control.json';
import otherServicesData from './content/other-services.json';

export type IconName =
  | 'video'
  | 'layers'
  | 'message'
  | 'briefcase'
  | 'file'
  | 'church'
  | 'home'
  | 'compass'
  | 'mic'
  | 'store'
  | 'play';

type Plan = {
  name: string;
  price: number;
  blurb: string;
  items: { label: string; value: number }[];
  stories?: string;
  featured?: boolean;
};

const { cta: ctaData, nav: navData, quote: quoteData, ...siteData } = settings;

export const site = siteData;
export const cta = ctaData;
export const nav = navData;
export const quote = quoteData;

export const mailto = (subject = cta.subject, body = cta.body) =>
  `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const hero = heroData;
export const problem = problemData;
export const howItWorks = withHowItWorksDefaults(howItWorksData);
export const steps = howItWorks.steps;

export const services = servicesData.services as {
  icon: IconName;
  title: string;
  body: string;
  detail: string;
}[];

export const servicesCta = { title: servicesData.ctaTitle, body: servicesData.ctaBody };

const { plans: planList, ...pricingRest } = pricingData;
// The monthly total is always the sum of the items, so it can't drift.
export const plans = (planList as Plan[]).map((plan) => ({
  ...plan,
  total: plan.items.reduce((sum, item) => sum + item.value, 0),
}));
export const pricingCopy = pricingRest;

export const audiences = audiencesData.audiences as {
  icon: IconName;
  title: string;
  body: string;
}[];

export const faqs = faqData.faqs;
export const faqTitle = faqData.title;
export const audienceTitle = audiencesData.title;
export const control = controlData;
export const otherServices = otherServicesData;
export const finalCta = finalCtaData;
