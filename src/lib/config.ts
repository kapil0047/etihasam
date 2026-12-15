/** Server-side configuration. Import only from server code. */
function bool(v: string | undefined, d: boolean) {
  if (v === undefined || v === "") return d;
  return v === "1" || v.toLowerCase() === "true";
}

export const config = {
  get siteUrl() {
    const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    return (process.env.SITE_URL || (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000")).replace(/\/$/, "");
  },
  get demoContent() {
    return bool(process.env.DEMO_CONTENT, process.env.NODE_ENV !== "production");
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
  get secret() {
    const s = process.env.APP_SECRET;
    if (!s || s.length < 32) {
      if (process.env.NODE_ENV === "production") throw new Error("APP_SECRET must be set (32+ chars).");
      return "insecure-development-secret-do-not-use-in-production";
    }
    return s;
  },
  get smsProvider() {
    return (process.env.SMS_PROVIDER || "demo").toLowerCase();
  },
  get cronSecret() {
    return process.env.CRON_SECRET || "";
  },
  get hospitality() {
    return {
      displayName: process.env.S7_DISPLAY_NAME || "S7 Hospitality Services",
      attribution: process.env.S7_ATTRIBUTION || "",
    };
  },
  get contact() {
    return {
      // Defaults are the official details published on etihasam.com/contact-us.
      email: process.env.CONTACT_EMAIL || "dhruvraj@etihasam.com",
      email2: process.env.CONTACT_EMAIL_2 || "priya@etihasam.com",
      phone: process.env.CONTACT_PHONE || "+91-9928338553",
      address: process.env.CONTACT_ADDRESS || "Collectorate office near Delhi Gate, Collectorate Road, Udaipur, Rajasthan 313001",
      social: {
        instagram: process.env.SOCIAL_INSTAGRAM || "",
        linkedin: process.env.SOCIAL_LINKEDIN || "",
        youtube: process.env.SOCIAL_YOUTUBE || "",
      },
    };
  },
};
