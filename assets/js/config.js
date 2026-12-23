/* Where the "Request your demo" form sends enquiries.

   Web3Forms (recommended for GitHub Pages / any static host):
     1. Go to https://web3forms.com, enter the email address that should receive enquiries,
        and copy the access key they email you.
     2. Paste it into web3formsKey below. Enquiries are then emailed to that address.
   With web3formsKey empty, the form falls back to contactEndpoint:
     - Node server (server/server.js) hosting this site:      '/api/contact'
     - PHP hosting with contact.php in the site root:          'contact.php' */
window.FX_CONFIG = {
  web3formsKey: '4956ae30-4147-445b-beab-841bfad53097',
  contactEndpoint: '/api/contact',
  email: 'sales@flexinextechnologies.com'
};
