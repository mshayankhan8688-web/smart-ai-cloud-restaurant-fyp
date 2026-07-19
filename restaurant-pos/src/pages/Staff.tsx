import { useEffect, useState } from 'react';
import { Plus, Search, Phone, Mail, Calendar, Shield, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { StaffFormModal } from '@/components/staff/StaffFormModal';
import { staffApi } from '@/api';
import { getInitials } from '@/utils/formatters';
import { STAFF_ROLES } from '@/utils/constants';
import type { Staff } from '@/types';

export function Staff() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [staffMembers, setStaffMembers] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Staff | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setStaffMembers(await staffApi.getAll());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (data: Partial<Staff> & { pin?: string }) => {
    if (editingMember) {
      const updated = await staffApi.update(editingMember.id, data);
      setStaffMembers((prev) => prev.map((s) => (s.id === editingMember.id ? updated : s)));
      toast.success('Staff member updated');
    } else {
      const created = await staffApi.create(data as Omit<Staff, 'id'> & { pin: string });
      setStaffMembers((prev) => [...prev, created]);
      toast.success('Staff member added');
    }
  };

  const filteredStaff = staffMembers.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || s.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Staff</h1>
          <p className="text-sm text-secondary-500 mt-1">{staffMembers.length} team members</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={() => { setEditingMember(null); setModalOpen(true); }}>
          Add Staff
        </Button>
      </div>

      <Card padding="md">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 text-sm text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {[{ value: 'all', label: 'All' }, ...STAFF_ROLES].map((role) => (
              <button
                key={role.value}
                onClick={() => setRoleFilter(role.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  roleFilter === role.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredStaff.map((member) => (
            <div
              key={member.id}
              className="p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800/50"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-300 font-semibold">
                    {getInitials(member.name)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">{member.name}</h3>
                    <Badge variant={member.status === 'active' ? 'success' : 'warning'}>{member.status}</Badge>
                  </div>
                </div>
                <button
                  onClick={() => { setEditingMember(member); setModalOpen(true); }}
                  className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 text-secondary-500"
                >
                  <Edit2 size={14} />
                </button>
              </div>
              <div className="space-y-1.5 text-sm text-secondary-500">
                <div className="flex items-center gap-2"><Shield size={14} /><span className="capitalize">{member.role}</span></div>
                <div className="flex items-center gap-2"><Mail size={14} /><span>{member.email}</span></div>
                <div className="flex items-center gap-2"><Phone size={14} /><span>{member.phone}</span></div>
                <div className="flex items-center gap-2"><Calendar size={14} /><span>Since {member.startDate}</span></div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <StaffFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        member={editingMember}
        onSave={handleSave}
      />
    </div>
  );
}
