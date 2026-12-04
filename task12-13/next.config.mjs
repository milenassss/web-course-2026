/** @type {import('next').NextConfig} */
const nextConfig = {
  // better-sqlite3 — нативный модуль Node.js, его не нужно собирать в бандл.
  serverExternalPackages: ['better-sqlite3'],
};

export default nextConfig;
