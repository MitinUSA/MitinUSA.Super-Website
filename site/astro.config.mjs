import { defineConfig } from 'astro/config';

// PORTABLE=1 builds the preview that works in any folder; otherwise the normal public build.
// The other half of the portable build is src/middleware.ts.
const portable = process.env.PORTABLE === '1';

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  outDir: portable ? './dist/preview' : './dist/site',
  // The private preview viewer refuses names that start with "_", so not the default "_astro".
  build: { format: 'directory', assets: 'assets' },
  vite: {
    define: { 'import.meta.env.PORTABLE': JSON.stringify(portable) },
    build: {
      rolldownOptions: {
        output: {
          // Astro names a page's style sheet after its file: "[series].astro" gives "_series_@_@astro".
          // Keep only "series", because the viewer refuses the "_" in front.
          assetFileNames: ({ names }) => `assets/${names[0]?.match(/^_*(.+?)_*@_@/)?.[1] ?? '[name]'}.[hash][extname]`,
        },
      },
    },
    ...(portable && {
      experimental: {
        // Script chunks find each other from their own address. Style sheets and fonts share the
        // assets folder, so "./name" is right. ({ relative: true } is ignored for CSS, because
        // Astro builds CSS in its server step and Vite refuses relative addresses there.)
        renderBuiltUrl: (file, { hostType }) =>
          hostType === 'css' ? `./${file.split('/').pop()}` : { relative: true },
      },
    }),
  },
});
