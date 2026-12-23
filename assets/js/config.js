/* ============================================================
   SITE_CONFIG - Laredo Hydro Excavation (PHONE-FIRST A/B track)
   Edit ONLY this file to swap in the live Twilio number and
   connect the lead form. Every phone link and label on every
   page is filled from here.
   ============================================================ */
window.SITE_CONFIG = {
  siteName: "Laredo Hydro Excavation",
  track: "phone-first",

  /* PHONE NUMBER ------------------------------------------------
     PLACEHOLDER: (956) 394-2444 is a reserved fictional 555 number.
     Before publishing, replace display / tel / sms with the live
     Twilio 956 local number:
       display: "(956) XXX-XXXX"   (how it appears on the page)
       tel:     "+1956XXXXXXX"     (used for tap-to-call links)
       sms:     "+1956XXXXXXX"     (used for tap-to-text links)   */
  phone: {
    enabled: true,
    display: "(956) 394-2444",
    tel: "+19563942444",
    sms: "+19563942444",
    smsEnabled: true
  },

  /* LEAD FORM ENDPOINT
     Default: Web3Forms (free). Create an access key at https://web3forms.com
     and paste it below, replacing the placeholder.
     Formspree alternative: set provider to "formspree" and endpoint to
     "https://formspree.io/f/YOUR_FORM_ID" (no access key needed). */
  form: {
    provider: "web3forms",
    endpoint: "https://api.web3forms.com/submit",
    accessKey: "d1bafb80-c809-4127-8d39-861c46ecadc4",
    subject: "New quote request - laredohydroexcavation.com"
  }
};
