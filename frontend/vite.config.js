import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sourceAuthImage =
  'C:\\Users\\Kalaiselvi\\.gemini\\antigravity\\brain\\908f62c2-3137-4080-a57d-35316ce38d8d\\modern_city_infrastructure_dusk_1797166484471.jpg';
const publicAuthImage = path.resolve(__dirname, 'public/auth-infrastructure.jpg');

function syncAuthImage() {
  try {
    if (fs.existsSync(sourceAuthImage)) {
      fs.mkdirSync(path.dirname(publicAuthImage), { recursive: true });
      fs.copyFileSync(sourceAuthImage, publicAuthImage);
    }
  } catch {
    // Ignore copy errors if source is unavailable
  }
}

syncAuthImage();

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'serve-auth-infrastructure',
      configureServer(server) {
        server.middlewares.use('/auth-infrastructure.jpg', (req, res, next) => {
          syncAuthImage();
          const fileToServe = fs.existsSync(publicAuthImage) ? publicAuthImage : sourceAuthImage;
          if (fs.existsSync(fileToServe)) {
            res.setHeader('Content-Type', 'image/jpeg');
            fs.createReadStream(fileToServe).pipe(res);
            return;
          }
          next();
        });
      },
    },
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:6427',
        changeOrigin: true,
        rewrite: (reqPath) => reqPath.replace(/^\/api/, ''),
      },
    },
  },
});
