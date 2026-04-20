import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/feed/:path*",
    "/teams/:path*",
    "/tournaments/:path*",
    "/profile/:path*",
    "/notifications/:path*",
    "/matches/:path*",
  ],
};