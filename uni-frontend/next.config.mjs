/** @type {import('next').NextConfig} */
const nextConfig = {
  // Now stable in Next.js 16+
  reactCompiler: true, 

  async rewrites() {
    return [
      {
        // FIX: Added '/' before :path* to ensure correct path matching
        source: "/api/v1/:path*", 
        destination: "http://localhost:5001/api/v1/:path*",
      },
    ];
  },

  // // FIX: In Next.js 14/15/16, bodySizeLimit moved out of 'experimental'
  // serverActions: {
  //   bodySizeLimit: '10mb',
  // },
};

export default nextConfig;
