/* Nightfall runtime config.
   Values are injected at build time from Netlify environment variables
   SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (see scripts/build-config.js).
   NEVER put a Supabase secret / service-role key here or in any client file.
   The placeholders below are replaced during `npm run build`; locally, copy
   .env.example to .env and run the build script, or edit the two values
   below for a local test only — never commit a real key. */
window.NIGHTFALL_CONFIG = {
  supabaseUrl: "__SUPABASE_URL__",
  supabasePublishableKey: "__SUPABASE_PUBLISHABLE_KEY__",
  supabaseProjectUrl: "https://ewdfqngdbuvmxyllfbjh.supabase.co"
};
