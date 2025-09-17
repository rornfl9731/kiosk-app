import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // 개발 환경에서 허용할 오리진을 명시 (경고 제거)
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "10.87.69.216",
    "*.local",
  ],
};

export default nextConfig;
