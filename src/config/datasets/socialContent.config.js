/**
 * Social Content Dataset Configurations (Metricool imports)
 * One config per platform: Instagram, LinkedIn, Facebook, TikTok, YouTube, GBP Reviews
 */

// ── Shared helpers ──────────────────────────────────────────────────────────

function numOrNull(val) {
  if (val === '' || val === undefined || val === null) return null;
  const n = Number(String(val).replace(/,/g, '.'));
  return isNaN(n) ? null : n;
}

function boolFromCSV(val) {
  if (val === '1' || val === 'true' || val === 'True') return true;
  if (val === '0' || val === 'false' || val === 'False') return false;
  return !!val;
}

/**
 * Unflatten dot-notation keys into nested objects and convert metric values to numbers.
 * e.g. { 'metrics.viewsOrganic': '1567', title: 'Hello' }
 *    → { metrics: { viewsOrganic: 1567 }, title: 'Hello' }
 * @param {object} flat - Flat mapped object from CSV import
 * @param {object} options - { numericPrefix: 'metrics' } to auto-convert to numbers
 */
function unflattenAndConvert(flat, { numericPrefix = 'metrics', skipNumeric = [] } = {}) {
  const result = {};
  for (const [key, value] of Object.entries(flat)) {
    if (key.startsWith('_')) continue;
    const parts = key.split('.');
    let current = result;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]] || typeof current[parts[i]] !== 'object') {
        current[parts[i]] = {};
      }
      current = current[parts[i]];
    }
    const lastKey = parts[parts.length - 1];
    // Convert to number if in metrics namespace (unless skipped)
    if (parts[0] === numericPrefix && !skipNumeric.includes(lastKey)) {
      current[lastKey] = numOrNull(value);
    } else {
      current[lastKey] = value;
    }
  }
  return result;
}

/** Derive a stable externalId from the post URL (used for dedup on re-import) */
function externalIdFromUrl(url) {
  if (!url) return undefined;
  // Strip trailing slashes/params and use last meaningful path segment
  const clean = url.replace(/[?#].*$/, '').replace(/\/+$/, '');
  const parts = clean.split('/');
  return parts[parts.length - 1] || undefined;
}

// ── Instagram Reels ─────────────────────────────────────────────────────────

export const instagramPostsConfig = {
  id: 'instagramPosts',
  entityType: 'socialContent',
  label: 'Post Instagram',
  labelPlural: 'Posts Instagram',
  icon: 'Instagram',

  basePath: '/marketing/social-seo',
  detailPath: null,

  dataSource: {
    store: 'apiStore',
    dataKey: 'instagramPosts',
    fetchAction: 'fetchInstagramPosts',
    deleteAction: 'deleteInstagramPost',
  },

  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  columns: [
    { key: 'title', label: 'Titre', width: '30%', truncate: true },
    { key: 'date', label: 'Date', format: 'date' },
    { key: 'metrics.viewsOrganic', label: 'Vues', render: 'number' },
    { key: 'metrics.reachOrganic', label: 'Reach', render: 'number' },
    { key: 'metrics.likesOrganic', label: 'Likes', render: 'number' },
    { key: 'metrics.commentsOrganic', label: 'Commentaires', render: 'number' },
    { key: 'metrics.sharesOrganic', label: 'Partages', render: 'number' },
    { key: 'metrics.engagementOrganic', label: 'Engagement %' },
    { key: 'metrics.reposts', label: 'Reposts', render: 'number' },
  ],

  search: {
    placeholder: 'Rechercher un post Instagram...',
    fields: ['title'],
  },

  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/marketing/social-seo/instagram/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
    ],
  },
  importConfig: {
    apiEndpoint: '/social-content/instagram',
    fields: [
      { csvKey: 'Id', modelKey: 'externalId', label: 'ID', example: '384701287196001' },
      { csvKey: 'URL', modelKey: 'url', label: 'URL', example: 'https://www.instagram.com/reel/...' },
      { csvKey: 'image', modelKey: 'imageUrl', label: 'Image URL', example: 'https://...' },
      { csvKey: 'title', modelKey: 'title', label: 'Titre', example: 'Fast and Curious...' },
      { csvKey: 'date', modelKey: 'date', label: 'Date', required: true, example: '2026-03-06 19:00' },
      { csvKey: 'Views (organic)', modelKey: 'metrics.viewsOrganic', label: 'Vues organiques', example: '1567' },
      { csvKey: 'Views (Paid)', modelKey: 'metrics.viewsPaid', label: 'Vues payees', example: '0' },
      { csvKey: 'Reach (Organic)', modelKey: 'metrics.reachOrganic', label: 'Reach organique', example: '837' },
      { csvKey: 'Reach (Paid)', modelKey: 'metrics.reachPaid', label: 'Reach paye', example: '0' },
      { csvKey: 'Likes (Organic)', modelKey: 'metrics.likesOrganic', label: 'Likes', example: '107' },
      { csvKey: 'Saved (Organic)', modelKey: 'metrics.savedOrganic', label: 'Enregistrements', example: '2' },
      { csvKey: 'Comments (Organic)', modelKey: 'metrics.commentsOrganic', label: 'Commentaires', example: '2' },
      { csvKey: 'Shares (Organic)', modelKey: 'metrics.sharesOrganic', label: 'Partages', example: '19' },
      { csvKey: 'Interactions (Organic)', modelKey: 'metrics.interactionsOrganic', label: 'Interactions', example: '130' },
      { csvKey: 'Interactions (Paid)', modelKey: 'metrics.interactionsPaid', label: 'Interactions payees', example: '0' },
      { csvKey: 'Engagement (Organic)', modelKey: 'metrics.engagementOrganic', label: 'Engagement %', example: '15.53' },
      { csvKey: 'Posts clicks (Paid)', modelKey: 'metrics.clicksPaid', label: 'Clics payes', example: '0' },
      { csvKey: 'Spend', modelKey: 'metrics.spend', label: 'Depense', example: '0' },
      { csvKey: 'Avg Watch Time (Organic)', modelKey: 'metrics.avgWatchTime', label: 'Temps moyen visionnage', example: '23037' },
      { csvKey: 'Video View Total Time (Organic)', modelKey: 'metrics.totalWatchTime', label: 'Temps total visionnage', example: '23221318' },
      { csvKey: '% View rate (+3 secs)', modelKey: 'metrics.viewRate3s', label: '% Vue +3s', example: '48.4' },
      { csvKey: 'Reposts', modelKey: 'metrics.reposts', label: 'Reposts', example: '11' },
    ],
    transform: (mapped) => {
      const result = unflattenAndConvert({ ...mapped, platform: 'instagram', type: 'reel' });
      result.externalId = externalIdFromUrl(result.url);
      return result;
    },
  },

  exportConfig: {
    fields: [
      { key: 'title', label: 'Titre' },
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'url', label: 'URL' },
      { key: 'metrics.viewsOrganic', label: 'Vues (organic)' },
      { key: 'metrics.reachOrganic', label: 'Reach (Organic)' },
      { key: 'metrics.likesOrganic', label: 'Likes' },
      { key: 'metrics.savedOrganic', label: 'Saved' },
      { key: 'metrics.commentsOrganic', label: 'Commentaires' },
      { key: 'metrics.sharesOrganic', label: 'Partages' },
      { key: 'metrics.interactionsOrganic', label: 'Interactions' },
      { key: 'metrics.engagementOrganic', label: 'Engagement %' },
      { key: 'metrics.avgWatchTime', label: 'Avg Watch Time' },
      { key: 'metrics.viewRate3s', label: '% View rate +3s' },
      { key: 'metrics.reposts', label: 'Reposts' },
    ],
    filename: 'instagram-posts',
    sheetName: 'Instagram',
  },
};

// ── LinkedIn Posts ───────────────────────────────────────────────────────────

export const linkedinPostsConfig = {
  id: 'linkedinPosts',
  entityType: 'socialContent',
  label: 'Post LinkedIn',
  labelPlural: 'Posts LinkedIn',
  icon: 'Linkedin',

  basePath: '/marketing/social-seo',
  detailPath: null,

  dataSource: {
    store: 'apiStore',
    dataKey: 'linkedinPosts',
    fetchAction: 'fetchLinkedinPosts',
    deleteAction: 'deleteLinkedinPost',
  },

  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  columns: [
    { key: 'title', label: 'Titre', width: '30%', truncate: true },
    { key: 'date', label: 'Date', format: 'date' },
    { key: 'type', label: 'Type' },
    { key: 'metrics.reactions', label: 'Reactions', render: 'number' },
    { key: 'metrics.comments', label: 'Commentaires', render: 'number' },
    { key: 'metrics.clicks', label: 'Clics', render: 'number' },
    { key: 'metrics.shares', label: 'Partages', render: 'number' },
    { key: 'metrics.impressions', label: 'Impressions', render: 'number' },
    { key: 'metrics.engagement', label: 'Engagement %' },
  ],

  search: {
    placeholder: 'Rechercher un post LinkedIn...',
    fields: ['title'],
  },

  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/marketing/social-seo/linkedin/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
    ],
  },
  importConfig: {
    apiEndpoint: '/social-content/linkedin',
    fields: [
      { csvKey: 'Title', modelKey: 'title', label: 'Titre', required: true, example: 'Nouveau campus...' },
      { csvKey: 'Date', modelKey: 'date', label: 'Date', required: true, example: '2026-03-09 10:52' },
      { csvKey: 'URL', modelKey: 'url', label: 'URL', example: 'https://www.linkedin.com/feed/...' },
      { csvKey: 'Reactions', modelKey: 'metrics.reactions', label: 'Reactions', example: '36' },
      { csvKey: 'LikeReactions', modelKey: 'metrics.likeReactions', label: 'Like', example: '' },
      { csvKey: 'PraiseReactions', modelKey: 'metrics.praiseReactions', label: 'Praise', example: '' },
      { csvKey: 'AppreciationReactions', modelKey: 'metrics.appreciationReactions', label: 'Appreciation', example: '' },
      { csvKey: 'EmpathyReactions', modelKey: 'metrics.empathyReactions', label: 'Empathy', example: '' },
      { csvKey: 'InterestReactions', modelKey: 'metrics.interestReactions', label: 'Interest', example: '' },
      { csvKey: 'EntertainmentReactions', modelKey: 'metrics.entertainmentReactions', label: 'Entertainment', example: '' },
      { csvKey: 'Comments', modelKey: 'metrics.comments', label: 'Commentaires', example: '10' },
      { csvKey: 'Clicks', modelKey: 'metrics.clicks', label: 'Clics', example: '44' },
      { csvKey: 'Shares', modelKey: 'metrics.shares', label: 'Partages', example: '2' },
      { csvKey: 'Impressions', modelKey: 'metrics.impressions', label: 'Impressions', example: '1278' },
      { csvKey: 'Engagement', modelKey: 'metrics.engagement', label: 'Engagement %', example: '6.42' },
      { csvKey: 'Vid. Views', modelKey: 'metrics.videoViews', label: 'Vues video', example: '' },
      { csvKey: 'Viewers', modelKey: 'metrics.viewers', label: 'Viewers', example: '' },
      { csvKey: 'Time Watched', modelKey: 'metrics.timeWatched', label: 'Temps visionne', example: '' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type', example: 'IMAGE' },
    ],
    transform: (mapped) => {
      if (mapped.title && mapped.title.length > 200) {
        mapped.title = mapped.title.substring(0, 200) + '...';
      }
      const result = unflattenAndConvert({ ...mapped, platform: 'linkedin' });
      result.externalId = externalIdFromUrl(result.url);
      return result;
    },
  },

  exportConfig: {
    fields: [
      { key: 'title', label: 'Titre' },
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'url', label: 'URL' },
      { key: 'type', label: 'Type' },
      { key: 'metrics.reactions', label: 'Reactions' },
      { key: 'metrics.comments', label: 'Commentaires' },
      { key: 'metrics.clicks', label: 'Clics' },
      { key: 'metrics.shares', label: 'Partages' },
      { key: 'metrics.impressions', label: 'Impressions' },
      { key: 'metrics.engagement', label: 'Engagement %' },
      { key: 'metrics.videoViews', label: 'Vues video' },
    ],
    filename: 'linkedin-posts',
    sheetName: 'LinkedIn',
  },
};

// ── Facebook Posts ───────────────────────────────────────────────────────────

export const facebookPostsConfig = {
  id: 'facebookPosts',
  entityType: 'socialContent',
  label: 'Post Facebook',
  labelPlural: 'Posts Facebook',
  icon: 'Facebook',

  basePath: '/marketing/social-seo',
  detailPath: null,

  dataSource: {
    store: 'apiStore',
    dataKey: 'facebookPosts',
    fetchAction: 'fetchFacebookPosts',
    deleteAction: 'deleteFacebookPost',
  },

  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  columns: [
    { key: 'content', label: 'Contenu', width: '30%', truncate: true },
    { key: 'date', label: 'Date', format: 'date' },
    { key: 'type', label: 'Type' },
    { key: 'metrics.reactions', label: 'Reactions', render: 'number' },
    { key: 'metrics.comments', label: 'Commentaires', render: 'number' },
    { key: 'metrics.shared', label: 'Partages', render: 'number' },
    { key: 'metrics.impressions', label: 'Impressions', render: 'number' },
    { key: 'metrics.reach', label: 'Reach', render: 'number' },
    { key: 'metrics.engagement', label: 'Engagement %' },
  ],

  search: {
    placeholder: 'Rechercher un post Facebook...',
    fields: ['content', 'title'],
  },

  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/marketing/social-seo/facebook/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
    ],
  },
  importConfig: {
    apiEndpoint: '/social-content/facebook',
    fields: [
      { csvKey: 'Image', modelKey: 'imageUrl', label: 'Image URL', example: 'https://...' },
      { csvKey: 'PostLink', modelKey: 'url', label: 'Lien du post', example: 'https://facebook.com/...' },
      { csvKey: 'Content', modelKey: 'content', label: 'Contenu', example: 'Retour sur le Forum...' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type', example: 'album' },
      { csvKey: 'Date', modelKey: 'date', label: 'Date', required: true, example: '2026-03-03 16:14' },
      { csvKey: 'Reactions', modelKey: 'metrics.reactions', label: 'Reactions', example: '30' },
      { csvKey: 'Reactions - like', modelKey: 'metrics.reactionsLike', label: 'Likes', example: '28' },
      { csvKey: 'Reactions - love', modelKey: 'metrics.reactionsLove', label: 'Love', example: '2' },
      { csvKey: 'Reactions - wow', modelKey: 'metrics.reactionsWow', label: 'Wow', example: '0' },
      { csvKey: 'Reactions - haha', modelKey: 'metrics.reactionsHaha', label: 'Haha', example: '0' },
      { csvKey: 'Reactions - sorry', modelKey: 'metrics.reactionsSorry', label: 'Sorry', example: '0' },
      { csvKey: 'Reactions - anger', modelKey: 'metrics.reactionsAnger', label: 'Anger', example: '0' },
      { csvKey: 'Comments', modelKey: 'metrics.comments', label: 'Commentaires', example: '1' },
      { csvKey: 'Shared', modelKey: 'metrics.shared', label: 'Partages', example: '1' },
      { csvKey: 'Clicks', modelKey: 'metrics.clicks', label: 'Clics', example: '21' },
      { csvKey: 'LinkClicks', modelKey: 'metrics.linkClicks', label: 'Clics lien', example: '0' },
      { csvKey: 'Impressions', modelKey: 'metrics.impressions', label: 'Impressions', example: '262' },
      { csvKey: 'Impressions (Organic)', modelKey: 'metrics.impressionsOrganic', label: 'Impressions organiques', example: '262' },
      { csvKey: 'Impressions (Paid)', modelKey: 'metrics.impressionsPaid', label: 'Impressions payees', example: '0' },
      { csvKey: 'Reach', modelKey: 'metrics.reach', label: 'Reach', example: '131' },
      { csvKey: 'Reach (Organic)', modelKey: 'metrics.reachOrganic', label: 'Reach organique', example: '131' },
      { csvKey: 'Reach (Paid)', modelKey: 'metrics.reachPaid', label: 'Reach paye', example: '0' },
      { csvKey: 'VideoViews', modelKey: 'metrics.videoViews', label: 'Vues video', example: '0' },
      { csvKey: 'VideoViews (Organic)', modelKey: 'metrics.videoViewsOrganic', label: 'Vues video organiques', example: '0' },
      { csvKey: 'VideoViews (Paid)', modelKey: 'metrics.videoViewsPaid', label: 'Vues video payees', example: '0' },
      { csvKey: 'VideoTimeWatched', modelKey: 'metrics.videoTimeWatched', label: 'Temps video visionne', example: '0' },
      { csvKey: 'Engagement', modelKey: 'metrics.engagement', label: 'Engagement %', example: '40.46' },
      { csvKey: 'Spent', modelKey: 'metrics.spent', label: 'Depense', example: '0' },
    ],
    transform: (mapped) => {
      if (!mapped.title && mapped.content) {
        mapped.title = mapped.content.substring(0, 100) + (mapped.content.length > 100 ? '...' : '');
      }
      const result = unflattenAndConvert({ ...mapped, platform: 'facebook' });
      result.externalId = externalIdFromUrl(result.url);
      return result;
    },
  },

  exportConfig: {
    fields: [
      { key: 'content', label: 'Contenu' },
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'type', label: 'Type' },
      { key: 'url', label: 'Lien' },
      { key: 'metrics.reactions', label: 'Reactions' },
      { key: 'metrics.comments', label: 'Commentaires' },
      { key: 'metrics.shared', label: 'Partages' },
      { key: 'metrics.clicks', label: 'Clics' },
      { key: 'metrics.impressions', label: 'Impressions' },
      { key: 'metrics.reach', label: 'Reach' },
      { key: 'metrics.engagement', label: 'Engagement %' },
      { key: 'metrics.spent', label: 'Depense' },
    ],
    filename: 'facebook-posts',
    sheetName: 'Facebook',
  },
};

// ── TikTok Posts ────────────────────────────────────────────────────────────

export const tiktokPostsConfig = {
  id: 'tiktokPosts',
  entityType: 'socialContent',
  label: 'Post TikTok',
  labelPlural: 'Posts TikTok',
  icon: 'Music',

  basePath: '/marketing/social-seo',
  detailPath: null,

  dataSource: {
    store: 'apiStore',
    dataKey: 'tiktokPosts',
    fetchAction: 'fetchTiktokPosts',
    deleteAction: 'deleteTiktokPost',
  },

  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  columns: [
    { key: 'title', label: 'Titre', width: '30%', truncate: true },
    { key: 'date', label: 'Date', format: 'date' },
    { key: 'metrics.views', label: 'Vues', render: 'number' },
    { key: 'metrics.likes', label: 'Likes', render: 'number' },
    { key: 'metrics.comments', label: 'Commentaires', render: 'number' },
    { key: 'metrics.shares', label: 'Partages', render: 'number' },
    { key: 'metrics.reach', label: 'Reach', render: 'number' },
    { key: 'metrics.engagement', label: 'Engagement %' },
    { key: 'metrics.forYou', label: 'For You %' },
  ],

  search: {
    placeholder: 'Rechercher un post TikTok...',
    fields: ['title'],
  },

  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/marketing/social-seo/tiktok/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
    ],
  },
  importConfig: {
    apiEndpoint: '/social-content/tiktok',
    fields: [
      { csvKey: 'Image', modelKey: 'imageUrl', label: 'Image URL', example: 'https://...' },
      { csvKey: 'URL', modelKey: 'url', label: 'URL', example: 'https://www.tiktok.com/...' },
      { csvKey: 'Title', modelKey: 'title', label: 'Titre', example: 'Fast and Curious...' },
      { csvKey: 'Date', modelKey: 'date', label: 'Date', required: true, example: '2026-03-06 21:17' },
      { csvKey: 'Link', modelKey: 'metrics.playerLink', label: 'Player link', example: 'https://...' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type', example: 'VIDEO' },
      { csvKey: 'Views', modelKey: 'metrics.views', label: 'Vues', example: '889' },
      { csvKey: 'Likes', modelKey: 'metrics.likes', label: 'Likes', example: '93' },
      { csvKey: 'Comments', modelKey: 'metrics.comments', label: 'Commentaires', example: '7' },
      { csvKey: 'Shares', modelKey: 'metrics.shares', label: 'Partages', example: '1' },
      { csvKey: 'Reach', modelKey: 'metrics.reach', label: 'Reach', example: '726' },
      { csvKey: 'Duration', modelKey: 'metrics.duration', label: 'Duree (s)', example: '84' },
      { csvKey: 'Engagement', modelKey: 'metrics.engagement', label: 'Engagement %', example: '13.91' },
      { csvKey: 'Full video watched rate', modelKey: 'metrics.fullWatchRate', label: 'Taux visionnage complet', example: '0.02' },
      { csvKey: 'Total time watched seconds', modelKey: 'metrics.totalWatchSeconds', label: 'Temps total (s)', example: '11572' },
      { csvKey: 'Avg. time watched seconds', modelKey: 'metrics.avgWatchSeconds', label: 'Temps moyen (s)', example: '16.84' },
      { csvKey: 'For You', modelKey: 'metrics.forYou', label: 'For You %', example: '88.9' },
      { csvKey: 'Follow', modelKey: 'metrics.follow', label: 'Follow %', example: '1.2' },
      { csvKey: 'Hashtag', modelKey: 'metrics.hashtag', label: 'Hashtag %', example: '0' },
      { csvKey: 'Sound', modelKey: 'metrics.sound', label: 'Sound %', example: '0' },
      { csvKey: 'Personal profile', modelKey: 'metrics.personalProfile', label: 'Profil %', example: '2.5' },
      { csvKey: 'Search', modelKey: 'metrics.search', label: 'Search %', example: '6.4' },
    ],
    transform: (mapped) => {
      const result = unflattenAndConvert({ ...mapped, platform: 'tiktok' }, { skipNumeric: ['playerLink'] });
      result.externalId = externalIdFromUrl(result.url);
      return result;
    },
  },

  exportConfig: {
    fields: [
      { key: 'title', label: 'Titre' },
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'url', label: 'URL' },
      { key: 'metrics.views', label: 'Vues' },
      { key: 'metrics.likes', label: 'Likes' },
      { key: 'metrics.comments', label: 'Commentaires' },
      { key: 'metrics.shares', label: 'Partages' },
      { key: 'metrics.reach', label: 'Reach' },
      { key: 'metrics.engagement', label: 'Engagement %' },
      { key: 'metrics.duration', label: 'Duree (s)' },
      { key: 'metrics.forYou', label: 'For You %' },
    ],
    filename: 'tiktok-posts',
    sheetName: 'TikTok',
  },
};

// ── YouTube Videos ──────────────────────────────────────────────────────────

export const youtubePostsConfig = {
  id: 'youtubePosts',
  entityType: 'socialContent',
  label: 'Video YouTube',
  labelPlural: 'Videos YouTube',
  icon: 'Youtube',

  basePath: '/marketing/social-seo',
  detailPath: null,

  dataSource: {
    store: 'apiStore',
    dataKey: 'youtubePosts',
    fetchAction: 'fetchYoutubePosts',
    deleteAction: 'deleteYoutubePost',
  },

  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  columns: [
    { key: 'title', label: 'Titre', width: '35%', truncate: true },
    { key: 'date', label: 'Date', format: 'date' },
    { key: 'metrics.views', label: 'Vues', render: 'number' },
    { key: 'metrics.watchMinutes', label: 'Minutes visionnees' },
    { key: 'metrics.avgViewDuration', label: 'Duree moy. (s)' },
    { key: 'metrics.likes', label: 'Likes', render: 'number' },
    { key: 'metrics.comments', label: 'Commentaires', render: 'number' },
    { key: 'metrics.shares', label: 'Partages', render: 'number' },
  ],

  search: {
    placeholder: 'Rechercher une video YouTube...',
    fields: ['title'],
  },

  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/marketing/social-seo/youtube/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
    ],
  },
  importConfig: {
    apiEndpoint: '/social-content/youtube',
    fields: [
      { csvKey: 'videoId', modelKey: 'externalId', label: 'Video ID', example: 'mlCeB6rJh7o' },
      { csvKey: 'thumbnailUrl', modelKey: 'imageUrl', label: 'Thumbnail URL', example: 'https://i.ytimg.com/...' },
      { csvKey: 'watchUrl', modelKey: 'url', label: 'URL', example: 'https://www.youtube.com/watch?v=...' },
      { csvKey: 'title', modelKey: 'title', label: 'Titre', required: true, example: 'Discovery Day 2024' },
      { csvKey: 'publishedAt', modelKey: 'date', label: 'Date', required: true, example: '2025-11-30 14:29' },
      { csvKey: 'views', modelKey: 'metrics.views', label: 'Vues', example: '109' },
      { csvKey: 'watchMinutes', modelKey: 'metrics.watchMinutes', label: 'Minutes visionnees', example: '45.06' },
      { csvKey: 'averageViewDuration', modelKey: 'metrics.avgViewDuration', label: 'Duree moyenne (s)', example: '24.8' },
      { csvKey: 'likes', modelKey: 'metrics.likes', label: 'Likes', example: '12' },
      { csvKey: 'dislikes', modelKey: 'metrics.dislikes', label: 'Dislikes', example: '0' },
      { csvKey: 'comments', modelKey: 'metrics.comments', label: 'Commentaires', example: '0' },
      { csvKey: 'shares', modelKey: 'metrics.shares', label: 'Partages', example: '0' },
    ],
    transform: (mapped) => {
      const result = unflattenAndConvert({ ...mapped, platform: 'youtube', type: 'video' });
      result.externalId = externalIdFromUrl(result.url);
      return result;
    },
  },

  exportConfig: {
    fields: [
      { key: 'title', label: 'Titre' },
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'url', label: 'URL' },
      { key: 'metrics.views', label: 'Vues' },
      { key: 'metrics.watchMinutes', label: 'Minutes visionnees' },
      { key: 'metrics.avgViewDuration', label: 'Duree moyenne (s)' },
      { key: 'metrics.likes', label: 'Likes' },
      { key: 'metrics.comments', label: 'Commentaires' },
      { key: 'metrics.shares', label: 'Partages' },
    ],
    filename: 'youtube-videos',
    sheetName: 'YouTube',
  },
};

// ── GBP Reviews ─────────────────────────────────────────────────────────────

export const gbpReviewsConfig = {
  id: 'gbpReviews',
  entityType: 'socialContent',
  label: 'Avis Google',
  labelPlural: 'Avis Google',
  icon: 'Star',

  basePath: '/marketing/social-seo',
  detailPath: null,

  dataSource: {
    store: 'apiStore',
    dataKey: 'gbpReviews',
    fetchAction: 'fetchGbpReviews',
    deleteAction: 'deleteGbpReview',
  },

  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  columns: [
    { key: 'title', label: 'Auteur', width: '15%' },
    { key: 'content', label: 'Message', width: '40%', truncate: true },
    { key: 'date', label: 'Date', format: 'date' },
    { key: 'metrics.starRating', label: 'Note' },
    { key: 'metrics.replied', label: 'Repondu' },
  ],

  search: {
    placeholder: 'Rechercher un avis...',
    fields: ['title', 'content'],
  },

  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/marketing/social-seo/gbp/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
    ],
  },
  importConfig: {
    apiEndpoint: '/social-content/gbp',
    fields: [
      { csvKey: 'User', modelKey: 'title', label: 'Auteur', required: true, example: 'Angelo Monvo' },
      { csvKey: 'Message', modelKey: 'content', label: 'Message', example: "C'est l'une des universites..." },
      { csvKey: 'Date', modelKey: 'date', label: 'Date', required: true, example: '2026-03-09 17:23' },
      { csvKey: 'starRating', modelKey: 'metrics.starRating', label: 'Note (1-5)', example: '5' },
      { csvKey: 'Replied', modelKey: 'metrics.replied', label: 'Repondu (0/1)', example: '0' },
    ],
    transform: (mapped) => {
      const result = unflattenAndConvert({ ...mapped, platform: 'gbp', type: 'review' });
      result.externalId = externalIdFromUrl(result.url) || `gbp-${mapped.date}`;
      // Convert replied to boolean
      if (result.metrics?.replied !== undefined) {
        result.metrics.replied = boolFromCSV(result.metrics.replied);
      }
      return result;
    },
  },

  exportConfig: {
    fields: [
      { key: 'title', label: 'Auteur' },
      { key: 'content', label: 'Message' },
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'metrics.starRating', label: 'Note' },
      { key: 'metrics.replied', label: 'Repondu' },
    ],
    filename: 'gbp-reviews',
    sheetName: 'Avis Google',
  },
};
