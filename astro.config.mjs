import { defineConfig } from 'astro/config';

const repoFull = process.env.GITHUB_REPOSITORY ?? '';
const [owner, repo] = repoFull.split('/');
const isUserSite = repo && owner && repo.toLowerCase() === `${owner.toLowerCase()}.github.io`;

const site = process.env.SITE_URL ?? (owner ? `https://${owner.toLowerCase()}.github.io` : 'http://localhost:4321');
const base = process.env.BASE_PATH ?? (repo && !isUserSite ? `/${repo}` : '/');

export default defineConfig({
  site,
  base,
  build: { inlineStylesheets: 'always' },
  trailingSlash: 'ignore',

  compressHTML: true,
});
