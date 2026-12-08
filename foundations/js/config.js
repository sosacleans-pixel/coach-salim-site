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
  /* Master switch, off by default. The card shows in production only if this is true AND consultBookingUrl is a real
     https URL. ?consultpreview=1 shows the card for review even while this is false. */
  consultEnabled: false,
  /* One booking page: Cal.com with Stripe connected (pick a slot and pay $35 in one step). */
  consultBookingUrl: "https://cal.com/coachsalim/app-wellness-consultation",

  /* Small print under the button. Cleared v2 text (card-copy-v2-CLEARED.md).
     Empty = this same cleared text is used from the script. Set false to hide the line. */
  consultPolicyText: "Optional. 45-minute online video call. $35 paid when you book. Full refund if you cancel within 3 business days of booking or at least 24 hours before your call. After that, if you cancel less than 24 hours before your call or miss it, the $35 isn't refunded, but you get one courtesy reschedule. Details in the Consultation Terms.",
  consultPolicyTextEs: "Opcional. Videollamada en l\u00ednea de 45 minutos. Los $35 se pagan al reservar. Reembolso completo si cancelas dentro de los 3 d\u00edas h\u00e1biles despu\u00e9s de reservar o al menos 24 horas antes de tu llamada. Pasado ese plazo, si cancelas con menos de 24 horas de aviso o no te presentas, los $35 no se reembolsan, pero tienes un cambio de horario de cortes\u00eda. Detalles en los T\u00e9rminos de la Consulta (en ingl\u00e9s).",

  /* Optional extra line above the button. Empty = hidden: the cleared v2 credit wording is part of the body. */
  consultCreditNote: "",
  consultCreditNoteEs: "",

  /* Consultation Terms page (proposed coachsalimheyaime.com/consult-terms/, not live).
     Empty or placeholder = "Consultation Terms" in the small print stays plain text. Set the full https:// URL only
     after that page is live. */
  consultTermsUrl: ""
};
