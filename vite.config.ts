import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { toolPaths } from './src/site.ts'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'tool-route-pages',
      apply: 'build',
      generateBundle: {
        order: 'post',
        handler(_options, bundle) {
          const index = bundle['index.html']
          if (!index || index.type !== 'asset') {
            this.error('Could not find the built index.html for the tool pages.')
          }

          // Each direct URL loads the same app with Vite's built asset links.
          for (const path of Object.values(toolPaths)) {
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
