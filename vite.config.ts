import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { toolPaths, writingPath } from './src/site.ts'
import { writingPieces } from './src/writing/pieces.ts'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'route-pages',
      apply: 'build',
      generateBundle: {
        order: 'post',
        handler(_options, bundle) {
          const index = bundle['index.html']
          if (!index || index.type !== 'asset') {
            this.error('Could not find the built index.html for the route pages.')
          }

          // Each direct URL loads the same app with Vite's built asset links.
          const paths = [
            ...Object.values(toolPaths),
            writingPath,
            ...writingPieces.map(({ slug }) => `${writingPath}/${slug}`),
          ]
          for (const path of paths) {
            this.emitFile({
              type: 'asset',
              fileName: `${path}/index.html`,
              source: index.source,
            })
          }
        },
      },
    },
  ],
})
