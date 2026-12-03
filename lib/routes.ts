/**
 * Places in the hub and posts in the feed that don't have their own page yet still open the
 * original demo. Point them at real routes as those pages are written.
 */
export const LEGACY_DEMO = '/legacy/layout-demo.html';
export const legacy = (view: 'review' | 'post') => `${LEGACY_DEMO}#${view}`;

export const ROUTES = {
  guides: '/cam-nang',
  food: '/am-thuc/',
  places: '/diem-den/',
  itineraries: '/lich-trinh/',
  services: '/dich-vu/',
  hotels: '/khach-san',
  tours: '/tour',
  resorts: '/resort',
  b2b: '/marketing-du-lich',
  b2bContact: '/marketing-du-lich#lien-he',
  restaurants: '/nha-hang',
  partner: '/hop-tac-du-lich',
  about: '/ve-chung-toi',
  policy: '/chinh-sach',
  contact: '/lien-he',
} as const;
