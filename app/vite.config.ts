import { invitation, coupleName } from './src/data/invitation';
import { escapeHtml, safeUrl } from './src/utils/presentation';

export default {
  publicDir: 'public-personal',
  plugins: [{
    name: 'wedding-metadata',
    transformIndexHtml(html: string) {
      const title = `Undangan Pernikahan | ${coupleName}`;
      const tags = [
        `<title>${escapeHtml(title)}</title>`,
        `<meta name="description" content="${escapeHtml(invitation.share.description)}">`,
        `<meta property="og:title" content="${escapeHtml(title)}">`,
        `<meta property="og:description" content="${escapeHtml(invitation.share.description)}">`,
        '<meta property="og:type" content="website">',
        '<meta property="og:locale" content="id_ID">',
        '<meta name="robots" content="noindex, nofollow">',
      ];
      if (invitation.share.url) tags.push(`<meta property="og:url" content="${safeUrl(invitation.share.url)}">`);
      if (invitation.share.image) tags.push(`<meta property="og:image" content="${safeUrl(invitation.share.image)}">`);
      if (invitation.coverPhoto) tags.push(`<link rel="preload" as="image" href="${safeUrl(invitation.coverPhoto.src)}" fetchpriority="high">`);
      return html.replace('<!-- wedding-metadata -->', tags.join('\n    '));
    },
  }],
};
