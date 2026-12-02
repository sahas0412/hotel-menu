/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow any uploaded data URLs or external hotel food photo URLs seamlessly
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
