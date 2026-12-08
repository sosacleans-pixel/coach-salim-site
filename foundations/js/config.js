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
  /* Policy line under the button. Attorney-cleared text (web-manager-brief.md lines 25 and 49), with the forfeit rule.
   * Empty = the same cleared text from consult.js. Set false to hide the line. */
  consultPolicyText: "Optional. 45-minute online video call. $35 paid when you book. Full refund if you cancel within 3 business days of booking. After that, free changes up to 24 hours before; inside 24 hours or a missed call, the $35 isn't refunded (one courtesy reschedule). Details in the Consultation Terms.",
  consultPolicyTextEs: "Opcional. Videollamada en l\u00ednea de 45 minutos. Pagas $35 al reservar. Reembolso completo si cancelas dentro de los 3 d\u00edas h\u00e1biles despu\u00e9s de reservar. Despu\u00e9s de eso, cambios sin costo hasta 24 horas antes; dentro de las 24 horas o si no asistes a la llamada, los $35 no se reembolsan (un cambio de horario de cortes\u00eda). Consulta los detalles en los T\u00e9rminos de la Consulta.", /* ES draft, for review */
  /* "$35 credited toward coaching" line, from the cleared card text (web-manager-brief.md line 46).
   * Empty = the same cleared text from consult.js. Set false to hide the line. */
  consultCreditNote: "The $35 is credited toward coaching if you sign up within 30 days.",
  consultCreditNoteEs: "Los $35 se acreditan a tu coaching si te inscribes dentro de los 30 d\u00edas.", /* ES draft, for review */
  /* Consultation Terms page (proposed coachsalimheyaime.com/consult-terms/, not live).
   * Empty or placeholder = "Consultation Terms" in the policy line stays plain text. */
  consultTermsUrl: ""
};
