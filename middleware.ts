export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/phones/:path*",
    "/customers/:path*",
    "/transactions/:path*",
    "/reports/:path*",
    "/api/phones/:path*",
    "/api/customers/:path*",
    "/api/transactions/:path*",
    "/api/dashboard/:path*",
    "/api/reports/:path*",
    "/api/upload/:path*",
  ],
};
