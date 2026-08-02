import * as migration_20260801_182053_redirects_collection from './20260801_182053_redirects_collection';

export const migrations = [
  {
    up: migration_20260801_182053_redirects_collection.up,
    down: migration_20260801_182053_redirects_collection.down,
    name: '20260801_182053_redirects_collection'
  },
];
