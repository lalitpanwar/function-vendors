// Blog pages use the same header/footer as the marketplace but live in their own
// route group: no marketplace-wide loading skeleton, so a missing article is a
// real 404 and a wrong-language URL is a real 308 redirect (good for SEO).
export { default } from "../(marketplace)/layout";
