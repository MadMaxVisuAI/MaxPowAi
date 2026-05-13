/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lvfiucoyzdkzxdcbagrj.supabase.co',
      },
    ],
  },
};

export default nextConfig;
