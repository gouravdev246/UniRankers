/** @type {import('next').NextConfig} */
const nextConfig = {
  // Now stable in Next.js 16+
  reactCompiler: true, 

  async rewrites() {
    const backendUrl = process.env.BACKEND_URL || "http://unibackend-loadbalancer-1319066357.ap-south-1.elb.amazonaws.com";
    return [
      {
        // FIX: Added '/' before :path* to ensure correct path matching
        source: "/api/v1/:path*", 
        destination: `${backendUrl}/api/v1/:path*`,
      },
    ];
  },

  // // FIX: In Next.js 14/15/16, bodySizeLimit moved out of 'experimental'
  // serverActions: {
  //   bodySizeLimit: '10mb',
  // },
};

export default nextConfig;
