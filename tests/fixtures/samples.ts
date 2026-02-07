/** Test data with known PII for validation. */
export const SAMPLES = {
  mixed: `
    Hi, my name is John Smith. You can reach me at john.smith@acme.com
    or call me at (555) 123-4567. My SSN is 123-45-6789 and my credit
    card is 4111-1111-1111-1111. Visit https://acme.com/profile for more.
    My server IP is 203.0.113.50.
  `.trim(),

  emailOnly: 'Contact us at support@example.com or sales@example.org',
  phoneOnly: 'Call us at 555-867-5309 or +44 20 7946 0958',
  ssnOnly: 'SSN: 234-56-7890',
  creditCardOnly: 'Card: 4111 1111 1111 1111',
  urlOnly: 'Visit https://secret-internal.corp.com/admin/users',
  ipOnly: 'Server: 203.0.113.42',
  dobOnly: 'Date of birth: 01/15/1990',
  addressOnly: 'I live at 123 Main Street',

  clean: 'Hello world, this text has no PII at all.',

  falsePositives: {
    fileNotation: 'file@2x.png',
    orderNumber: 'Order #1234567890',
    idNumber: 'ID: 3000000000000004',
    versionString: 'v1.2.3.4',
    privateIP: '192.168.1.1',
    localhost: '127.0.0.1',
    yearRange: 'From 2020-2025 the growth was 150%',
  },
};
