/** @type {import('next').NextConfig} */
const nextConfig = {
  // Let phones/tablets on the local network use the dev server (JS chunks + HMR).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
};

export default nextConfig;
