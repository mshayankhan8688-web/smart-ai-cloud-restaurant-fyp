import type { Table } from './types.js';

export const tables: Table[] = [
  { id: 'tbl-01', number: 1, capacity: 2, status: 'available', section: 'Main Hall' },
  { id: 'tbl-02', number: 2, capacity: 2, status: 'occupied', section: 'Main Hall', serverId: 'stf-003' },
  { id: 'tbl-03', number: 3, capacity: 4, status: 'occupied', section: 'Main Hall', serverId: 'stf-003' },
  { id: 'tbl-04', number: 4, capacity: 4, status: 'reserved', section: 'Main Hall' },
  { id: 'tbl-05', number: 5, capacity: 6, status: 'available', section: 'Main Hall' },
  { id: 'tbl-06', number: 6, capacity: 6, status: 'occupied', section: 'Main Hall', serverId: 'stf-004' },
  { id: 'tbl-07', number: 7, capacity: 2, status: 'cleaning', section: 'Window Side' },
  { id: 'tbl-08', number: 8, capacity: 2, status: 'available', section: 'Window Side' },
  { id: 'tbl-09', number: 9, capacity: 4, status: 'occupied', section: 'Window Side', serverId: 'stf-004' },
  { id: 'tbl-10', number: 10, capacity: 4, status: 'available', section: 'Window Side' },
  { id: 'tbl-11', number: 11, capacity: 8, status: 'occupied', section: 'VIP Room', serverId: 'stf-005' },
  { id: 'tbl-12', number: 12, capacity: 6, status: 'reserved', section: 'VIP Room' },
  { id: 'tbl-13', number: 13, capacity: 4, status: 'available', section: 'Terrace' },
  { id: 'tbl-14', number: 14, capacity: 2, status: 'occupied', section: 'Terrace', serverId: 'stf-005' },
  { id: 'tbl-15', number: 15, capacity: 4, status: 'available', section: 'Terrace' },
];
