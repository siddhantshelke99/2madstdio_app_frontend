export interface AnalyticsConfig {
  /** Production canonical origin (always HTTPS, no trailing slash). */
  siteUrl: string;
  /** Real GA4 Measurement ID (e.g. G-XXXXXXXXXX). Leave empty until provisioned. */
  gaMeasurementId: string;
  /** Optional Google Tag Manager Container ID (e.g. GTM-XXXXXXX). Leave empty until provisioned. */
  gtmContainerId: string;
  /** Google Search Console HTML verification meta token. Leave empty or use DNS TXT verification. */
  googleSiteVerification: string;
}

export const ANALYTICS_CONFIG: AnalyticsConfig = {
  siteUrl: 'https://2nomadstudio.com',
  gaMeasurementId: '',
  gtmContainerId: '',
  googleSiteVerification: '',
};
