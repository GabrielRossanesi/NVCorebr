// Consent must precede the loader AND the supplied gtag('js') command. Preserve
// Google's snippet verbatim after this prelude; never add another loader.
export const googleTagHead = `<script>
  window.dataLayer = window.dataLayer || [];
  (function(){dataLayer.push(arguments);})('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
</script>
<!-- Google tag -->
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MNR39F27"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<script>
  window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
</script>`;
