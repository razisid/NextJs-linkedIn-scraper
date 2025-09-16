import { withAuth } from "next-auth/middleware";

export default withAuth(
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);
// "postinstall": "node node_modules/puppeteer/install.js"
export const config = {
  matcher: ["/home",],
};
