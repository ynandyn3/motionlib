import { Config } from '@remotion/cli/config';
import path from 'node:path';
Config.setPublicDir('library');
Config.setEntryPoint('remotion/index.ts');
Config.overrideWebpackConfig((c) => ({
  ...c,
  resolve: {
    ...c.resolve,
    alias: { ...c.resolve?.alias, '@engine': path.resolve('engine') },
  },
}));
