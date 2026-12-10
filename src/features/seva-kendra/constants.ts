export const RADIUS_STEPS = [5, 10, 25, 50] as const;

export const SEVA_ROUTES = {
  home: '/(private)/(stack)/seva',
  list: '/(private)/(stack)/seva/list',
  detail: (id: string) => `/(private)/(stack)/seva/${encodeURIComponent(id)}`,
} as const;
