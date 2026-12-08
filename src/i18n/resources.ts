import enAuth from './locales/en/auth.json';
import enCommon from './locales/en/common.json';
import enFeed from './locales/en/feed.json';
import enMessages from './locales/en/messages.json';
import enProfile from './locales/en/profile.json';

import hiAuth from './locales/hi/auth.json';
import hiCommon from './locales/hi/common.json';
import hiFeed from './locales/hi/feed.json';
import hiMessages from './locales/hi/messages.json';
import hiProfile from './locales/hi/profile.json';

export const resources = {
  en: {
    common: enCommon,
    auth: enAuth,
    feed: enFeed,
    messages: enMessages,
    profile: enProfile,
  },

  hi: {
    common: hiCommon,
    auth: hiAuth,
    feed: hiFeed,
    messages: hiMessages,
    profile: hiProfile,
  },
} as const;