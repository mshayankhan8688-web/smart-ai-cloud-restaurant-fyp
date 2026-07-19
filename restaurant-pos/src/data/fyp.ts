/** FYP project content aligned with the proposal template. */
export const FYP = {
  domain: 'Software Engineering',
  fields: ['Artificial Intelligence', 'Cloud-Based Web Systems'],
  overview:
    'An AI-powered restaurant management platform for intelligent decision making.',
  homeIntro: {
    title: 'Welcome to Smart AI Integrated Cloud_Based Restaurant Management System',
    detail:
      'This Final Year Project unifies Point of Sale, kitchen workflow, inventory, and AI analytics in one cloud-ready web system. Use the top navigation to explore AI Features, About, Tech, Menu, and Contact — then open Staff Login to try Admin, Manager, and Cashier portals.',
    bullets: [
      'Public website for guests and FYP demonstration',
      'Role-based staff portal for daily operations',
      'Django + Pandas AI services for forecasts and sentiment',
      'Designed for AWS deployment and real restaurant workflows',
    ],
  },
  problem: {
    title: 'Traditional systems only manage orders, billing, and inventory',
    points: [
      'Lack demand prediction and intelligent recommendations',
      'No automated sentiment analysis',
      'Results in food wastage and revenue loss',
      'AI integration improves efficiency and profitability',
    ],
  },
  expectedResults: [
    { title: 'Sales prediction accuracy above 80%', detail: 'ML forecasting on historical sales data' },
    { title: 'Smart product recommendations', detail: 'Association rules to boost average order value' },
    { title: 'Automatic review sentiment classification', detail: 'NLP labels feedback as positive, neutral, or negative' },
    { title: 'Cloud-based scalable system', detail: 'Designed for secure AWS deployment growth' },
    { title: 'Interactive dashboards and reports', detail: 'Visual analytics for owners and managers' },
  ],
  aiFeatures: [
    {
      title: 'ML Sales Forecasting',
      detail:
        'Linear Regression and Random Forest models predict daily demand and revenue from historical sales. Admins see 7–14 day forecasts in **AI Features → Sales Forecast** to plan staffing, prep, and purchasing before peak hours.',
      points: [
        'Time-series sales & order volume trends',
        'Target accuracy above 80%',
        'Visible in Admin → AI Features → Sales Forecast',
      ],
    },
    {
      title: 'Association Rule Mining',
      detail:
        'Apriori-style association rules find items that sell together (for example steak with sides or pizza with dessert). The POS can surface smart add-on recommendations to raise average order value.',
      points: [
        'Frequently bought-together patterns',
        'Supports upselling during checkout',
        'Admin → AI Features → Recommendations',
      ],
    },
    {
      title: 'NLP Sentiment Analysis',
      detail:
        'Naïve Bayes / Logistic Regression classify customer reviews as positive, neutral, or negative. Owners track service themes and respond faster to complaints that hurt ratings.',
      points: [
        'Automated review labeling',
        'Average rating & theme insights',
        'Admin → AI Features → Sentiment',
      ],
    },
    {
      title: 'Automated Model Training',
      detail:
        'Models refresh on restaurant historical data so forecasts and sentiment stay current as the menu and season change. AI Chat Box answers admin questions using live snapshots; Waste & Revenue optimizer reduces loss.',
      points: [
        'Retrain on new sales & feedback',
        'AI Chat Box for admin Q&A',
        'Admin → AI Features → Waste & Revenue',
      ],
    },
  ],
  about: {
    title: 'About the Project',
    lead:
      'Smart AI Integrated Cloud_Based Restaurant Management System is a Final Year Project in Software Engineering with special focus on Artificial Intelligence and cloud-based web systems. It turns a traditional restaurant POS into an intelligent operations platform.',
    paragraphs: [
      'Beyond taking orders and printing bills, the system forecasts demand, recommends products, classifies customer sentiment, and helps reduce food waste — improving efficiency and profitability for owners and managers.',
      'The public site demonstrates the brand and sample menu; the staff portal delivers dashboards, POS, kitchen display, inventory, menu management, Reports, and admin-only **AI Features** with role-based access.',
    ],
    highlights: [
      { title: 'Domain', text: 'Software Engineering · AI · Cloud Web Systems' },
      { title: 'Product', text: 'AI-Driven Restaurant Management System' },
      { title: 'Users', text: 'Owners, Managers, Cashiers, Kitchen & Servers' },
      { title: 'AI access', text: 'Admin sidebar → AI Features (4 modules)' },
    ],
  },
  requirements: [
    'User Authentication (Admin, Manager, Cashier)',
    'Order & Inventory Management',
    'Billing and Payment Processing',
    'Role-based access control',
    'Secure cloud deployment and scalability',
  ],
  targetUsers: [
    { role: 'Restaurant Owners', benefit: 'Strategic insight, less waste, higher profit' },
    { role: 'Managers', benefit: 'Operations, staff, and inventory oversight' },
    { role: 'Cashiers', benefit: 'Fast POS billing and order handling' },
    { role: 'Customers', benefit: 'Better service driven by sentiment insights' },
  ],
  technologies: {
    backend: 'Python (Django) AI services · Node.js / Express API',
    frontend: 'React.js + Vite + Tailwind CSS',
    database: 'In-memory store for demo · MongoDB-compatible models',
    ai: 'Pandas, NumPy, Scikit-learn-style pipelines, NLTK concepts, Gemini-ready chat',
    cloud: 'Amazon Web Services (AWS) — EC2, RDS, S3',
  },
  techDetails: [
    {
      label: 'Frontend',
      value: 'React.js + Vite + Tailwind CSS',
      detail: 'Public website, staff dashboards, POS UI, and role-based navigation in one SPA.',
    },
    {
      label: 'Backend API',
      value: 'Node.js · Express · TypeScript',
      detail: 'Auth, orders, menu, inventory, staff, and reports REST endpoints on port 5000.',
    },
    {
      label: 'AI Backend',
      value: 'Django + Pandas',
      detail: 'Forecast, sentiment, waste optimizer, and AI Chat Box services on port 8000.',
    },
    {
      label: 'Database',
      value: 'Dev store · Mongo-ready models',
      detail: 'Seeded menu, staff PINs, sales history for demos without a local DB install.',
    },
    {
      label: 'AI Libraries',
      value: 'Pandas · NumPy · NLP / ML',
      detail: 'Analytics engines power forecast accuracy goals, recommendations, and review labels.',
    },
    {
      label: 'Cloud',
      value: 'Amazon Web Services',
      detail: 'Architecture prepared for EC2 hosting, RDS data, and S3 media storage.',
    },
  ],
  cloud: [
    { service: 'EC2', use: 'Application hosting for web & API layers' },
    { service: 'RDS', use: 'Managed relational database for production data' },
    { service: 'S3', use: 'Menus, images, and report file storage' },
  ],
  menuSection: {
    title: 'Our Menu',
    detail:
      'Explore signature dishes used across POS ordering, kitchen tickets, forecasting, and recommendations. Prices range from espresso at $3.49 to the Seafood Platter for Two at $49.99.',
    notes: [
      'Categories: Starters, Mains, Pizza, Pasta, Seafood, Salads, Beverages, Desserts, Specials',
      'Staff manage availability in Manage Menu; guests browse the public Menu page',
      'Top sellers include Grilled Ribeye Steak, Margherita DOP, and Tiramisu',
    ],
  },
  contact: {
    title: 'Contact',
    detail:
      'Reach the Smart AI Integrated Cloud_Based Restaurant Management System project team for a demo, FYP questions, or restaurant partnership inquiries. Use Staff Login for live portal access with the seeded demo accounts.',
    topics: [
      'FYP demonstration & walkthrough',
      'AI modules (forecast, sentiment, recommendations)',
      'Staff portal roles & training',
      'Cloud deployment discussion',
    ],
  },
  competitors: [
    { name: 'Toast POS', note: 'Strong POS, limited deep AI analytics' },
    { name: 'Square POS', note: 'Payments-first, basic reporting' },
    { name: 'Oracle Restaurant Solutions', note: 'Enterprise suite, heavier footprint' },
  ],
  differentiator:
    'Our system differentiates with integrated AI analytics — forecasting, recommendations, and sentiment in one platform.',
  research: [
    'Evaluate ML model accuracy for sales prediction',
    'Measure impact of recommendation system on revenue',
    'Analyze sentiment impact on service improvement',
    'Use performance metrics for evaluation',
  ],
};
