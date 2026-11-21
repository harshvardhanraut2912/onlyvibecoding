/**
 * Agarwal Business Center — Client Configuration
 * Single source of truth for branding, contact, services and pricing.
 */

export const clientConfig = {
  googleReviewUrl: 'https://share.google/OuL4U5GWT61m0lskV',
  name: 'Agarwal Business Center',
  shortName: 'Agarwal Xerox',
  tagline: 'Print · Copy · Scan · Binding — Smart Business & Student Counter',
  pitch: 'High-speed Xerox, digital colour printing, instant document scanning, and custom binding with automated counter queue.',
  logo: `${import.meta.env.BASE_URL}logo.png`,
  
  // Theme derived directly from client logo (#02A0EA Cyan Blue + #03357D Deep Royal Navy)
  palette: {
    brand: '#02A0EA',
    brandDark: '#03357D',
    brandLight: '#E6F6FD',
    brandGradient: '#38BDF8',
    navy: '#03204E',
    surface: '#FFFFFF',
    bg: '#F4F6FA',
    line: '#E2E8F0'
  },

  contact: {
    phone: '+91 98224 56789',
    whatsapp: '919822456789',
    email: 'orders@agarwalbusiness.in',
    address: 'Shop 4, Sai Plaza, Opp. Engineering College, Pune 411001',
    hours: 'Mon – Sat: 8:30 AM – 9:30 PM · Sunday: 10:00 AM – 6:00 PM',
    upiId: 'agarwalbusiness@okaxis',
    gstNumber: '27AAACA1234B1Z5'
  },

  // Base pricing tokens (in Rupees)
  pricing: {
    bwPerA4Page: 2.0,
    colorPerA4Page: 10.0,
    bwPerA3Page: 6.0,
    colorPerA3Page: 25.0,
    bwPerA5Page: 1.5,
    colorPerA5Page: 7.0,
    duplexDiscountPercent: 10,
    paperTypePremiums: {
      standard75: 0,
      premium85: 1.0,
      bond100: 2.5,
      glossy180: 8.0,
      matte180: 8.0
    },
    binding: {
      none: 0,
      spiral: 40,
      thermal: 70,
      hardcover: 150
    },
    lamination: {
      none: 0,
      a4: 25,
      a3: 50
    }
  },

  // Highlighted shop services displayed on landing & customer menu
  services: [
    { id: 'xerox', name: 'High-Speed Xerox & Print', desc: 'B&W & Vibrant Colour on 75–100 GSM paper', icon: 'Printer', startingAt: 2 },
    { id: 'binding', name: 'Spiral & Hard Binding', desc: 'Project reports, dissertations & manuals', icon: 'BookOpen', startingAt: 40 },
    { id: 'lamination', name: 'Gloss / Matte Lamination', desc: 'A4 & A3 certificates, ID cards and posters', icon: 'Shield', startingAt: 25 },
    { id: 'scanning', name: 'Multi-Page High-Res Scan', desc: '600 DPI searchable PDF & Cloud Delivery', icon: 'Scan', startingAt: 5 },
    { id: 'passport', name: 'Instant Passport Photos', desc: '8 or 16 glossy passport copies in 2 mins', icon: 'Camera', startingAt: 60 },
    { id: 'visiting', name: 'Business Cards & Flyers', desc: '350 GSM premium textured card printing', icon: 'CreditCard', startingAt: 199 }
  ],

  // Admin demo credentials
  demoAuth: {
    email: 'owner@agarwal.demo',
    password: 'demo123'
  }
};
