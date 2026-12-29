import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { readFileSync } from 'fs'

const pkg = JSON.parse(readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf-8'))

// manifest から参照するため、ハッシュを付けない固定のファイル名にする
const BACKGROUND_FILE = 'assets/background.js'

const manifest = {
  manifest_version: 3,
  name: 'X Eyes',
  version: pkg.version,
  description: 'View tweets cleanly without X\'s interface',
  browser_specific_settings: {
    gecko: {
      id: 'x-eyes@example.com',
      strict_min_version: '142.0',
      data_collection_permissions: {
        required: ['none']
      }
    },
    gecko_android: {
      strict_min_version: '142.0'
    }
  },
  permissions: ['webRequest', 'webRequestBlocking', 'webNavigation', 'tabs', 'storage'],
  host_permissions: [
    '*://x.com/*',
    '*://twitter.com/*',
    'https://api.fxtwitter.com/*',
    'https://pbs.twimg.com/*',
    'https://video.twimg.com/*'
  ],
  background: {
    scripts: [BACKGROUND_FILE],
    type: 'module'
  },
  icons: {
    48: 'icons/icon-48.png',
    96: 'icons/icon-96.png'
  },
  web_accessible_resources: [
    {
      resources: ['x-eyes.html', 'twemoji/*'],
      matches: ['*://x.com/*', '*://twitter.com/*']
    }
  ]
}

function emitManifest(): Plugin {
  return {
    name: 'emit-manifest',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'manifest.json',
        source: JSON.stringify(manifest, null, 2)
      })
    }
  }
}

export default defineConfig({
  plugins: [vue(), emitManifest()],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src')
    }
  },
  build: {
    outDir: 'dist',
    // manifest の strict_min_version に合わせる
    target: 'firefox142',
    modulePreload: { polyfill: false },
    emptyDirFirst: true,
    rollupOptions: {
      input: {
        'x-eyes': resolve(import.meta.dirname, 'x-eyes.html'),
        background: resolve(import.meta.dirname, 'src/background/index.ts')
      },
      output: {
        entryFileNames: (chunk) =>
          chunk.name === 'background' ? BACKGROUND_FILE : 'assets/[name]-[hash].js'
      }
    }
  }
})
