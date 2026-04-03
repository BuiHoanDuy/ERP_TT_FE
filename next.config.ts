/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "utfs.io",
        port: "",
      },
      {
        protocol: "https",
        hostname: "api.slingacademy.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "api.slingacademy.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "phf-minio.hiaivn.store",
        port: "",
      },
    ],
  },
  transpilePackages: ["geist"],
  eslint: {
    ignoreDuringBuilds: false,
  },
};

module.exports = nextConfig;
