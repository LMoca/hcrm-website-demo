/**
 * Where the Studio is served. In production it's a secret address (SANITY_STUDIO_BASE_PATH, e.g.
 * /edit-<32 hex characters>) so the CMS login isn't at a guessable URL; locally it's /studio.
 *
 * The address must be /edit- followed by 24+ hex characters: robots.txt blocks the /edit- prefix (so nothing crawls
 * the login or anything beyond it) without revealing the secret part, and scripts/build-studio.mjs refuses any other
 * shape.
 */
// one path segment (Git Bash on Windows can turn /edit-… into C:/Program Files/Git/edit-…; keep the last part)
export const basePath = '/' + ((process.env.SANITY_STUDIO_BASE_PATH || 'studio').split(/[\/]/).filter(Boolean).pop() || 'studio');
