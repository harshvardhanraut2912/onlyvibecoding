/**
 * Agarwal Business Center — Initial Mock Data
 * Realistic Indian print-shop seed data with relative timestamps.
 */

export const INITIAL_PRINTERS = [
  {
    id: 'pr-1',
    name: 'Canon imageRUNNER 2625',
    category: 'Heavy Duty Multifunction B&W',
    ip: '192.168.1.101',
    status: 'ready',
    mode: 'bw',
    tonerLevel: 82,
    paperTrayLevel: 94,
    supportedSizes: ['A4', 'A3', 'Legal'],
    currentJob: null,
    totalJobsToday: 48
  },
  {
    id: 'pr-2',
    name: 'HP LaserJet Pro MFP 4104',
    category: 'High-Speed Duplex B&W Desk',
    ip: '192.168.1.102',
    status: 'ready',
    mode: 'bw',
    tonerLevel: 64,
    paperTrayLevel: 72,
    supportedSizes: ['A4', 'A5'],
    currentJob: null,
    totalJobsToday: 62
  },
  {
    id: 'pr-3',
    name: 'Epson EcoTank L3250',
    category: 'Digital Colour InkTank',
    ip: '192.168.1.103',
    status: 'ready',
    mode: 'color',
    tonerLevel: 91,
    paperTrayLevel: 85,
    supportedSizes: ['A4', 'A5', 'Photo 4x6'],
    currentJob: null,
    totalJobsToday: 29
  },
  {
    id: 'pr-4',
    name: 'Canon PIXMA G3010',
    category: 'High-Gloss Photo & Certificate Desk',
    ip: '192.168.1.104',
    status: 'ready',
    mode: 'color',
    tonerLevel: 45,
    paperTrayLevel: 58,
    supportedSizes: ['A4', 'A3', 'Glossy'],
    currentJob: null,
    totalJobsToday: 18
  }
];

/* ---------- Live demo order generator (data only, no real documents) ---------- */
const NAMES = ['Rohan Agarwal','Sneha Kulkarni','Imran Shaikh','Priya Deshmukh','Aditya Sharma','Pooja Mehta','Amit Joshi','Tanvi Patwardhan','Vikram Gaikwad','Neha More','Rajesh Patil','Kavita Salunkhe','Omkar Jadhav','Shruti Bhosale','Karan Malhotra','Ananya Iyer','Siddharth Rane','Mitali Chavan','Yash Pawar','Isha Kapoor','Harsh Thakur','Rutuja Kale','Faizan Sayyed','Divya Nair','Pratik Wagh','Meera Joshi','Nikhil Deshpande','Swati Kulkarni'];
const FILES = [
  ['Project_Synopsis_TE_Comp.pdf','pdf',18,'bw'],['Aadhaar_Card_Front_Back.jpg','jpg',1,'color'],['Engineering_Mechanics_Notes.pdf','pdf',42,'bw'],
  ['Resume_Software_Engineer.pdf','pdf',2,'bw'],['Architectural_FloorPlan_Ground.pdf','pdf',3,'color'],['Passport_Size_8Photos.jpg','jpg',1,'color'],
  ['Balance_Sheet_FY25_CA.pdf','pdf',6,'bw'],['Internship_Offer_Letter.pdf','pdf',3,'color'],['Land_Registry_7_12_Extract.pdf','pdf',4,'bw'],
  ['Chemistry_Lab_Manual_Final.pdf','pdf',28,'bw'],['DBMS_Unit3_Notes.pdf','pdf',34,'bw'],['PAN_Card_Scan.jpg','jpg',1,'color'],
  ['Rent_Agreement_Draft.pdf','pdf',9,'bw'],['Mini_Project_Report.pdf','pdf',56,'bw'],['Electricity_Bill_Oct.pdf','pdf',2,'bw'],
  ['College_Fee_Receipt.pdf','pdf',1,'bw'],['Exam_Hall_Ticket.pdf','pdf',1,'bw'],['Visiting_Card_Design.pdf','pdf',1,'color'],
  ['Birth_Certificate_Copy.jpg','jpg',1,'color'],['Maths_PYQ_Set_2024.pdf','pdf',22,'bw'],['Seminar_PPT_Handout.pdf','pdf',16,'color'],
  ['Bank_Statement_6M.pdf','pdf',12,'bw'],['Poster_A3_Science_Fair.pdf','pdf',1,'color'],['GATE_Formula_Sheet.pdf','pdf',8,'bw'],
  ['Offer_Letter_Signed.pdf','pdf',2,'color'],['Thesis_Chapter_2.pdf','pdf',38,'bw'],['Ration_Card_Scan.jpg','jpg',1,'bw'],['Marksheet_SSC_HSC.pdf','pdf',2,'color']
];
const PAYS = ['UPI','UPI QR','GPay','PhonePe','PayTM','Cash at Counter'];
const PRINTERS_BY_MODE = { bw: ['Canon imageRUNNER 2625','HP LaserJet Pro MFP 4104'], color: ['Epson EcoTank L3250','Canon PIXMA G3010'] };

export function makeDemoOrder(i, status, minutesAgo = 0) {
  const f = FILES[i % FILES.length];
  const name = NAMES[(i * 7 + 3) % NAMES.length];
  const mode = f[3];
  const copies = 1 + ((i * 3) % 4);
  const pages = f[2];
  const rate = mode === 'color' ? 8 : 1.5;
  const total = Math.max(10, Math.round(pages * copies * rate * (f[1] === 'jpg' ? 1 : 0.6)));
  const num = 101 + i;
  const dur = 7000 + ((i * 1370) % 7000);
  return {
    id: 'ord-' + num,
    token: 'A-' + num,
    customerName: name,
    customerPhone: '+91 9' + (8000 + ((i * 937) % 1999)) + ' ' + String(10000 + ((i * 7919) % 89999)).slice(0, 5),
    fileName: f[0],
    fileType: f[1],
    fileSizeMb: Math.round((0.5 + ((i * 13) % 90) / 10) * 10) / 10,
    pageCount: pages,
    settings: {
      colorMode: mode, paperSize: 'a4', sides: pages > 10 ? 'duplex' : 'single',
      pagesPerSheet: 1, copies, paperType: 'standard75', binding: 'none', lamination: 'none'
    },
    totalAmount: total,
    paymentStatus: 'paid',
    paymentMethod: PAYS[i % PAYS.length],
    status,
    createdAt: new Date(Date.now() - minutesAgo * 60 * 1000).toISOString(),
    statusSince: Date.now() - Math.floor(Math.random() * 3000),
    printDuration: dur,
    assignedPrinter: status === 'queued' ? null : PRINTERS_BY_MODE[mode][i % 2]
  };
}

// 28 seed orders: a few printing, a few ready, some queued, rest completed (+1 failed)
const SEED_STATUS = [
  'printing','printing','printing','printing',
  'ready_to_print','ready_to_print','ready_to_print',
  'queued','queued','queued','queued','queued',
  'completed','completed','completed','completed','completed','completed','completed','completed',
  'completed','completed','failed','completed','completed','completed','completed','completed'
];
export const INITIAL_ORDERS = SEED_STATUS.map((st, i) =>
  makeDemoOrder(i, st, st === 'queued' ? 2 + i : st === 'completed' || st === 'failed' ? 20 + i * 6 : 4 + i)
);

export const INITIAL_CUSTOMERS = [
  { id: 'c-1', name: 'Rohan Agarwal', phone: '+91 98231 44550', ordersCount: 14, totalSpent: 1450, lastVisit: '10 mins ago', category: 'Student' },
  { id: 'c-2', name: 'Sneha Kulkarni', phone: '+91 99702 33411', ordersCount: 8, totalSpent: 620, lastVisit: '25 mins ago', category: 'Regular' },
  { id: 'c-3', name: 'Imran Shaikh', phone: '+91 98810 99882', ordersCount: 22, totalSpent: 2840, lastVisit: '1 hour ago', category: 'Corporate' },
  { id: 'c-4', name: 'Priya Deshmukh', phone: '+91 97654 22109', ordersCount: 5, totalSpent: 390, lastVisit: 'Today', category: 'Job Seeker' },
  { id: 'c-5', name: 'Aditya Sharma', phone: '+91 91580 44211', ordersCount: 19, totalSpent: 4200, lastVisit: 'Today', category: 'Architect' },
  { id: 'c-6', name: 'Pooja Mehta', phone: '+91 98220 11984', ordersCount: 6, totalSpent: 480, lastVisit: 'Yesterday', category: 'Student' },
  { id: 'c-7', name: 'Amit Joshi', phone: '+91 94220 88761', ordersCount: 31, totalSpent: 3650, lastVisit: 'Yesterday', category: 'CA / Legal' },
  { id: 'c-8', name: 'Tanvi Patwardhan', phone: '+91 98901 22340', ordersCount: 9, totalSpent: 790, lastVisit: '2 days ago', category: 'Student' },
  { id: 'c-9', name: 'Vikram Gaikwad', phone: '+91 98228 90123', ordersCount: 12, totalSpent: 1100, lastVisit: '2 days ago', category: 'Advocate' },
  { id: 'c-10', name: 'Neha More', phone: '+91 99234 56712', ordersCount: 17, totalSpent: 1820, lastVisit: '3 days ago', category: 'Student' },
  { id: 'c-11', name: 'Rajesh Patil', phone: '+91 98501 34120', ordersCount: 4, totalSpent: 260, lastVisit: '4 days ago', category: 'Retail' },
  { id: 'c-12', name: 'Kavita Salunkhe', phone: '+91 97631 89012', ordersCount: 11, totalSpent: 1340, lastVisit: '5 days ago', category: 'Teacher' }
];

export const INITIAL_ANALYTICS = {
  todayRevenue: 2840,
  todayOrders: 38,
  pagesPrintedToday: 846,
  avgTurnaroundMinutes: 3.5,
  queueLength: 2,
  revenueLast7Days: [
    { day: 'Mon', revenue: 2450, pages: 720 },
    { day: 'Tue', revenue: 2890, pages: 840 },
    { day: 'Wed', revenue: 3120, pages: 910 },
    { day: 'Thu', revenue: 2780, pages: 810 },
    { day: 'Fri', revenue: 3450, pages: 1040 },
    { day: 'Sat', revenue: 4100, pages: 1260 },
    { day: 'Today', revenue: 2840, pages: 846 }
  ],
  serviceDistribution: [
    { name: 'Xerox & B&W Print', percent: 52, color: '#02A0EA' },
    { name: 'Colour Print', percent: 24, color: '#38BDF8' },
    { name: 'Spiral / Hard Binding', percent: 14, color: '#03357D' },
    { name: 'Lamination & Photos', percent: 10, color: '#10B981' }
  ],
  hourlyOrders: [
    { hour: '9 AM', count: 3 },
    { hour: '11 AM', count: 8 },
    { hour: '1 PM', count: 6 },
    { hour: '3 PM', count: 5 },
    { hour: '5 PM', count: 9 },
    { hour: '7 PM', count: 7 }
  ]
};
