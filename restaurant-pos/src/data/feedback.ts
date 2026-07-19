export interface CustomerFeedback {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  source: 'dine-in' | 'online' | 'survey';
  createdAt: string;
  orderId?: string;
}

const now = new Date();

function daysAgo(days: number): string {
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export const customerFeedback: CustomerFeedback[] = [
  { id: 'fb-001', customerName: 'Aisha Khan', rating: 5, comment: 'Excellent food and friendly staff. The ribeye was cooked perfectly!', source: 'dine-in', createdAt: daysAgo(1), orderId: 'ORD-002' },
  { id: 'fb-002', customerName: 'James Wilson', rating: 4, comment: 'Great atmosphere and delicious pasta. Service was a bit slow during peak hour.', source: 'dine-in', createdAt: daysAgo(2) },
  { id: 'fb-003', customerName: 'Fatima Ali', rating: 5, comment: 'Amazing tiramisu and wonderful hospitality. Will definitely return!', source: 'online', createdAt: daysAgo(3) },
  { id: 'fb-004', customerName: 'Omar Hassan', rating: 2, comment: 'Food was cold and we waited too long. Disappointed with the service.', source: 'dine-in', createdAt: daysAgo(4) },
  { id: 'fb-005', customerName: 'Emily Chen', rating: 5, comment: 'Fresh ingredients, fast service, love the margherita pizza!', source: 'survey', createdAt: daysAgo(5) },
  { id: 'fb-006', customerName: 'Raj Patel', rating: 3, comment: 'Average experience. Food was good but nothing special.', source: 'dine-in', createdAt: daysAgo(6) },
  { id: 'fb-007', customerName: 'Sara Ahmed', rating: 5, comment: 'Outstanding dining experience. Staff went above and beyond.', source: 'online', createdAt: daysAgo(7) },
  { id: 'fb-008', customerName: 'Mike Johnson', rating: 1, comment: 'Terrible wait time. Order was wrong and staff seemed rude.', source: 'dine-in', createdAt: daysAgo(8) },
  { id: 'fb-009', customerName: 'Layla Noor', rating: 4, comment: 'Very good seafood platter. Fresh and tasty. Recommend!', source: 'dine-in', createdAt: daysAgo(9) },
  { id: 'fb-010', customerName: 'David Lee', rating: 5, comment: 'Best restaurant in town. Excellent wine pairing suggestions.', source: 'survey', createdAt: daysAgo(10) },
  { id: 'fb-011', customerName: 'Hina Malik', rating: 4, comment: 'Lovely ambiance and great desserts. Bruschetta was delicious.', source: 'dine-in', createdAt: daysAgo(11) },
  { id: 'fb-012', customerName: 'Chris Brown', rating: 2, comment: 'Stale bread and slow kitchen. Expected better for the price.', source: 'online', createdAt: daysAgo(12) },
  { id: 'fb-013', customerName: 'Zara Sheikh', rating: 5, comment: 'Perfect family dinner. Kids loved the pizza and staff was kind.', source: 'dine-in', createdAt: daysAgo(13) },
  { id: 'fb-014', customerName: 'Tom Harris', rating: 3, comment: 'Decent food, okay service. Portion sizes could be larger.', source: 'survey', createdAt: daysAgo(14) },
  { id: 'fb-015', customerName: 'Nadia Raza', rating: 5, comment: 'Incredible risotto! Fast, friendly, and spotless restaurant.', source: 'dine-in', createdAt: daysAgo(15) },
  { id: 'fb-016', customerName: 'Kevin Park', rating: 4, comment: 'Good value for money. Enjoyed the calamari and lemonade.', source: 'online', createdAt: daysAgo(16) },
  { id: 'fb-017', customerName: 'Amna Tariq', rating: 2, comment: 'Long wait and cold soup. Not happy with tonight visit.', source: 'dine-in', createdAt: daysAgo(18) },
  { id: 'fb-018', customerName: 'Peter Smith', rating: 5, comment: 'Exceptional steak and wonderful service from Mohamed.', source: 'dine-in', createdAt: daysAgo(20) },
  { id: 'fb-019', customerName: 'Yasmin Qureshi', rating: 4, comment: 'Great lunch spot. Fresh salads and quick service.', source: 'survey', createdAt: daysAgo(22) },
  { id: 'fb-020', customerName: 'Alex Turner', rating: 3, comment: 'Food quality varies. Sometimes excellent, sometimes average.', source: 'online', createdAt: daysAgo(25) },
  { id: 'fb-021', customerName: 'Bilal Khan', rating: 5, comment: 'Love this place! Amazing flavors and beautiful presentation.', source: 'dine-in', createdAt: daysAgo(28) },
  { id: 'fb-022', customerName: 'Grace Kim', rating: 4, comment: 'Pleasant evening. Good music and tasty truffle mushroom pizza.', source: 'dine-in', createdAt: daysAgo(29) },
];
