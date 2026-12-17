// Unterpfad, unter dem die Seite läuft (z. B. "/Resource-PECAN" auf GitHub Pages).
// Leer = Seite läuft im Root (lokal, Live Server, eigene Domain).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath,
  assetPrefix: basePath || undefined,

  // Statischen Export aktivieren
  output: 'export',
  
  // Trailing slash für bessere nginx Kompatibilität
  trailingSlash: true,
  
  // Bilder ohne Optimierung (für statischen Export)
  images: {
    unoptimized: true,
  },
  
  // Asset prefix falls du einen Subdomain/Pfad verwendest
  // assetPrefix: '/network-theory',
  
  // Base path falls die App nicht im Root läuft
  // basePath: '/network-theory',
};

export default nextConfig;