/* Functional Foundations config. The anon key is the project's PUBLIC key (the same one the 22-Day app ships).
 * It can only call public.foundations_join(); the table itself is closed to the public. Never put a secret here. */
window.FOUNDATIONS_CONFIG = {
  supabaseUrl: "https://olncfwohfpgpmygxjpcm.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9sbmNmd29oZnBncG15Z3hqcGNtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE3MzQ0ODgsImV4cCI6MjEwNzMxMDQ4OH0.rcjQ4E2oPVyth1bboHvwRFqUtwAAAkmUw1TGwF20_Uc",
  memberKey: "cs_foundations_member_v1",
  progressKey: "cs_foundations_progress_v3",
  /* Month-to-month offer link. Single source for the landing and app CTA.
   * Leave empty to hide the CTA. Never put a {{placeholder}} here.
   * Current value: site contact form with Balanced Wellness Monthly pre-selected (not a checkout).
   * Attorney cleared this wording (C3) on 2026-12-07. Do not email this CTA. Confirm FormSubmit delivers before publish. */
  monthlyTrainingUrl: "https://coachsalimheyaime.com/?service=balanced-wellness-monthly#contact",
  /* App Wellness Consultation ($35, 45 min, online video), optional card. PREVIEW BUILD.
   * One booking page: Cal.com with Stripe connected (pick a slot and pay $35 in one step).
   * Placeholder "{{BOOKING_URL}}" keeps the card hidden in production. Use the full https:// URL when it exists. */
  consultBookingUrl: "{{BOOKING_URL}}",
  /* Policy line under the button. Empty = hidden. Pending Attorney review.
   * Draft: "Optional. 45-minute online video call. $35 paid when you book. Free reschedule up to 24 hours before." */
  consultPolicyText: "",
  consultPolicyTextEs: "", /* ES draft, for review */
  /* "$35 credited toward coaching" line. Empty = hidden. Pending Attorney review.
   * Draft: "The $35 is credited toward coaching if you sign up within 30 days." */
  consultCreditNote: "",
  consultCreditNoteEs: "" /* ES draft, for review */
};
