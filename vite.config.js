import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const apiOrigin = env.VITE_SCM_PUBLIC_API_ORIGIN || '';
  if (apiOrigin) {
    const url = new URL(apiOrigin);
    if (url.origin !== apiOrigin || apiOrigin !== 'https://manager.supercuper.se')
      throw new Error('Public sports API must use the registered SCM production origin');
  }
  if (
    env.VITE_SCM_ENVIRONMENT === 'production' &&
    apiOrigin !== 'https://manager.supercuper.se'
  )
    throw new Error('Production builds require the registered SCM public sports API');
  return {
    server: {
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/assets/images/originals/**'],
      },
    },
    build: {
      rollupOptions: {
        output: {
          entryFileNames: 'assets/app-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            const sourceName = assetInfo.names?.[0] || assetInfo.name || '';
            return sourceName.endsWith('.css') ? 'assets/app-[hash].css' : 'assets/[name]-[hash][extname]';
          },
        },
      },
    },
  };
});
