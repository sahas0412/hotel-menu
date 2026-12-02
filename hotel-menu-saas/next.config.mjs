/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow placeholder image domains for development
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "via.placeholder.com" },
    ],
  },
};

export default nextConfig;
