import { defineCliConfig } from 'sanity/cli';
import { basePath } from './basePath';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || '',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  project: { basePath },
});
