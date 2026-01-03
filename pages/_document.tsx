import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="description" content="Tneen Electronics Store - Your trusted source for laptops, monitors, phones, and electronics in Somaliland, Somalia, and Ethiopia. Shop the latest technology with free shipping and secure payment options." />
        <meta name="keywords" content="electronics store, laptops, monitors, phones, Somaliland, Hargeisa, Bburco, Somalia, Ethiopia, online shopping, electronics" />
        <meta name="author" content="Tneen Electronics Store" />
        <meta name="robots" content="index, follow" />
        <meta name="googlebot" content="index, follow" />
        
        {/* PWA Meta Tags */}
        <meta name="application-name" content="Tneen Store" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Tneen Store" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#2563eb" />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta name="theme-color" content="#2563eb" />
        
        {/* Favicons */}
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="shortcut icon" href="/favicon.ico" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://tneenstore.com/" />
        <meta property="og:title" content="Tneen Electronics Store - Best Electronics in Somaliland" />
        <meta property="og:description" content="Shop the latest laptops, monitors, phones, and electronics. Free shipping across Somaliland, Somalia, and Ethiopia." />
        <meta property="og:image" content="/LOGO.png" />
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://tneenstore.com/" />
        <meta property="twitter:title" content="Tneen Electronics Store - Best Electronics in Somaliland" />
        <meta property="twitter:description" content="Shop the latest laptops, monitors, phones, and electronics. Free shipping across Somaliland, Somalia, and Ethiopia." />
        <meta property="twitter:image" content="/LOGO.png" />
        
        {/* Geo targeting */}
        <meta name="geo.region" content="SO" />
        <meta name="geo.placename" content="Somaliland" />
        <meta name="geo.position" content="9.5;44.0" />
        <meta name="ICBM" content="9.5, 44.0" />
        
        {/* Local business schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Store",
              "name": "Tneen Electronics Store",
              "description": "Your trusted source for laptops, monitors, phones, and electronics in Somaliland, Somalia, and Ethiopia",
              "url": "https://tneenstore.com",
              "logo": "https://tneenstore.com/LOGO.png",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "SO",
                "addressRegion": "Somaliland"
              },
              "areaServed": [
                {
                  "@type": "Country",
                  "name": "Somaliland"
                },
                {
                  "@type": "Country",
                  "name": "Somalia"
                },
                {
                  "@type": "Country",
                  "name": "Ethiopia"
                }
              ],
              "priceRange": "$$"
            })
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

