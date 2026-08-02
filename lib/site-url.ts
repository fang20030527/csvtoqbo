const defaultSiteUrl = "https://www.csvtoqbo.app";

export const siteUrl = (process.env.SITE_URL ?? defaultSiteUrl).replace(
  /\/+$/,
  "",
);
