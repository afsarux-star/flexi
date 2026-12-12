/* Where the contact form sends enquiries. Pick one:
   - Node server (server/server.js) hosting this site:      '/api/contact'   (default)
   - PHP hosting with contact.php in the site root:          'contact.php'
   - Static host (e.g. GitHub Pages) + Node server elsewhere: 'https://your-api-host.com/api/contact' */
window.FX_CONFIG = {
  contactEndpoint: '/api/contact',
  email: 'sales@flexinextechnologies.com'
};
