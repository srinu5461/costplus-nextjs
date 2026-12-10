'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import {
  Receipt, Plus, Search, Eye, DollarSign,
  AlertCircle, CheckCircle, Clock, Calendar, Trash2
} from 'lucide-react';
import { projectId, publicAnonKey } from '@/lib/supabase';
import { DeleteConfirmModal } from '@/components/ui/DeleteConfirmModal';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-d1fbc049`;

interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId?: string;
  customer: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
  };
  items: any[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'unpaid' | 'paid' | 'overdue' | 'cancelled';
  dueDate: string;
  createdAt: string;
  paidAt?: string;
  notes?: string;
}

export function Invoices() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; invoiceNumber: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/invoices/list`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setInvoices(data.invoices || []);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const confirmDeleteInvoice = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`${API_URL}/invoices/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (response.ok) {
        setInvoices(prev => prev.filter(inv => inv.id !== deleteTarget.id));
        setDeleteTarget(null);
      } else {
        alert('Failed to delete invoice');
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      alert('Failed to delete invoice');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (invoice: Invoice) => {
    const isOverdue = invoice.status === 'unpaid' && new Date(invoice.dueDate) < new Date();

    if (isOverdue) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-full font-bold text-[11px] uppercase tracking-wider">
          <span className="material-symbols-outlined text-[13px]">warning</span>
          Overdue
        </span>
      );
    }

    switch (invoice.status) {
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#e6f4ef] text-[#006243] border border-[#b2d8ca] rounded-full font-bold text-[11px] uppercase tracking-wider">
            <span className="material-symbols-outlined text-[13px]">check_circle</span>
            Paid
          </span>
        );
      case 'unpaid':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full font-bold text-[11px] uppercase tracking-wider">
            <span className="material-symbols-outlined text-[13px]">schedule</span>
            Unpaid
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#f8f9ff] text-[#434655] border border-[#dce9ff] rounded-full font-bold text-[11px] uppercase tracking-wider">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#f8f9ff] text-[#434655] border border-[#dce9ff] rounded-full font-bold text-[11px] uppercase tracking-wider">
            {invoice.status}
          </span>
        );
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customer.email.toLowerCase().includes(searchQuery.toLowerCase());

    let matchesStatus = true;
    if (filterStatus === 'overdue') {
      matchesStatus = inv.status === 'unpaid' && new Date(inv.dueDate) < new Date();
    } else if (filterStatus !== 'all') {
      matchesStatus = inv.status === filterStatus;
    }

    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: invoices.length,
    unpaid: invoices.filter(i => i.status === 'unpaid').length,
    overdue: invoices.filter(i => i.status === 'unpaid' && new Date(i.dueDate) < new Date()).length,
    unpaidAmount: invoices.filter(i => i.status === 'unpaid').reduce((sum, i) => sum + i.total, 0),
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto pb-8 space-y-5">
        <div className="animate-pulse space-y-4">
          <div className="h-20 w-full bg-[#eff4ff] rounded-xl border border-[#dce9ff]"></div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-[#eff4ff] rounded-xl border border-[#dce9ff]"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-8 space-y-5">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-[#dce9ff] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b1c30] mb-1 tracking-tight font-['Plus_Jakarta_Sans']">ATO Tax Invoices</h1>
          <p className="text-xs sm:text-sm text-[#434655] font-medium">Manage customer invoices and track payment statuses</p>
        </div>
        <button
          onClick={() => router.push('/admin/invoices/create')}
          className="h-10 px-5 bg-[#004ac6] hover:bg-[#003a9e] text-white rounded-xl font-bold transition-all shadow-sm active:scale-95 flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer w-full sm:w-auto"
        >
          <Plus className="size-4" />
          Create Invoice
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Invoices', value: stats.total, icon: 'receipt_long', color: 'text-[#004ac6]', bg: 'bg-[#eff4ff]', border: 'border-[#dce9ff]' },
          { label: 'Unpaid', value: stats.unpaid, icon: 'schedule', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
          { label: 'Overdue', value: stats.overdue, icon: 'warning', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200' },
          { label: 'Unpaid Amount', value: `$${stats.unpaidAmount.toFixed(2)}`, icon: 'payments', color: 'text-[#004ac6]', bg: 'bg-[#eff4ff]', border: 'border-[#dce9ff]' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm border border-[#dce9ff] hover:border-[#004ac6]/30 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#434655] mb-1">{stat.label}</p>
                <p className={`text-2xl sm:text-3xl font-black ${stat.label === 'Overdue' ? 'text-red-600' : 'text-[#0b1c30]'}`}>{stat.value}</p>
              </div>
              <div className={`size-11 rounded-xl ${stat.bg} border ${stat.border} flex items-center justify-center shrink-0`}>
                <span className={`material-symbols-outlined text-[22px] ${stat.color}`}>{stat.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl p-3.5 shadow-sm border border-[#dce9ff] flex flex-col sm:flex-row items-center justify-between gap-3 w-full">
        <div className="relative max-w-sm sm:max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#434655]" />
          <Input
            type="text"
            placeholder="Search invoices by # or customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 bg-[#f8f9ff] border-[#dce9ff] rounded-xl focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] transition-all text-xs sm:text-sm font-semibold w-full"
          />
        </div>
        <div className="w-full sm:w-44 shrink-0">
          <Select value={filterStatus} onValueChange={(val) => setFilterStatus(val)}>
            <SelectTrigger className="h-10 bg-[#f8f9ff] border-[#dce9ff] rounded-xl focus:ring-1 focus:ring-[#004ac6] text-xs sm:text-sm font-bold text-[#0b1c30] cursor-pointer">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent className="bg-white border border-[#dce9ff] rounded-xl shadow-xl z-50">
              <SelectItem value="all" className="cursor-pointer text-xs sm:text-sm font-bold text-[#0b1c30]">All Status</SelectItem>
              <SelectItem value="unpaid" className="cursor-pointer text-xs sm:text-sm font-bold text-amber-700">Unpaid</SelectItem>
              <SelectItem value="overdue" className="cursor-pointer text-xs sm:text-sm font-bold text-red-700">Overdue</SelectItem>
              <SelectItem value="paid" className="cursor-pointer text-xs sm:text-sm font-bold text-[#006243]">Paid</SelectItem>
              <SelectItem value="cancelled" className="cursor-pointer text-xs sm:text-sm font-bold text-[#434655]">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main List */}
      <div className="bg-white rounded-xl shadow-sm border border-[#dce9ff] overflow-hidden">
        <div className="p-4 border-b border-[#dce9ff] flex justify-between items-center bg-[#f8f9ff]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#004ac6] text-[18px]">receipt_long</span>
            <h3 className="text-sm font-bold text-[#0b1c30]">Invoices List</h3>
          </div>
          <span className="text-[11px] font-bold text-[#434655] bg-[#eff4ff] border border-[#dce9ff] px-3 py-1 rounded-full">
            {filteredInvoices.length} Records
          </span>
        </div>

        {filteredInvoices.length > 0 ? (
          <div className="w-full overflow-x-auto">
            <div className="min-w-[850px]">
              <div className="flex items-center px-6 py-3 border-b border-[#dce9ff] bg-[#eff4ff]">
                <div className="w-[30%] text-[11px] font-bold text-[#434655] uppercase tracking-wider">Invoice Details</div>
                <div className="w-[30%] text-[11px] font-bold text-[#434655] uppercase tracking-wider">Customer</div>
                <div className="w-[20%] text-[11px] font-bold text-[#434655] uppercase tracking-wider">Status</div>
                <div className="w-[10%] text-[11px] font-bold text-[#434655] uppercase tracking-wider">Amount</div>
                <div className="w-[10%] text-[11px] font-bold text-[#434655] uppercase tracking-wider text-right">Actions</div>
              </div>
              <div className="divide-y divide-[#eff4ff]">
                {filteredInvoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center px-6 py-4 hover:bg-[#f8f9ff] transition-colors">
                    <div className="w-[30%] flex items-center gap-3">
                      <div className="size-10 rounded-xl bg-[#eff4ff] border border-[#dce9ff] flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[#004ac6] text-[18px]">receipt_long</span>
                      </div>
                      <div>
                        <span className="font-mono text-xs font-bold text-[#0b1c30] bg-[#eff4ff] px-2 py-0.5 rounded border border-[#dce9ff] block w-fit">
                          {invoice.invoiceNumber}
                        </span>
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#434655] mt-1">
                          <Calendar className="size-3" />
                          <span>{new Date(invoice.createdAt).toLocaleDateString('en-AU')}</span>
                        </div>
                      </div>
                    </div>
                    <div className="w-[30%] min-w-0 pr-4">
                      <p className="font-bold text-sm text-[#0b1c30] truncate">{invoice.customer.name}</p>
                      <p className="text-xs text-[#434655] truncate">{invoice.customer.email}</p>
                    </div>
                    <div className="w-[20%]">
                      {getStatusBadge(invoice)}
                    </div>
                    <div className="w-[10%]">
                      <p className="font-black text-[#0b1c30] text-sm">${invoice.total.toFixed(2)}</p>
                      <p className="text-[11px] text-[#434655]">{invoice.items?.length || 0} item{invoice.items?.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="w-[10%] flex justify-end gap-1.5">
                      <button
                        onClick={() => router.push(`/admin/invoices/${invoice.id}`)}
                        className="size-8 rounded-xl bg-[#eff4ff] hover:bg-[#dce9ff] border border-[#dce9ff] text-[#004ac6] transition-all flex items-center justify-center cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="size-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteTarget({ id: invoice.id, invoiceNumber: invoice.invoiceNumber }); }}
                        className="size-8 rounded-xl bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 hover:text-red-700 transition-all flex items-center justify-center cursor-pointer"
                        title="Delete Invoice"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center p-12">
            <div className="bg-[#eff4ff] size-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#dce9ff]">
              <span className="material-symbols-outlined text-[#004ac6] text-[32px]">receipt_long</span>
            </div>
            <h3 className="text-base font-bold text-[#0b1c30] mb-1">No invoices found</h3>
            <p className="text-xs text-[#434655] font-medium mb-5">
              {searchQuery || filterStatus !== 'all' ? "Try adjusting your filters" : 'Create your first invoice to get started'}
            </p>
            <button
              onClick={() => router.push('/admin/invoices/create')}
              className="h-10 px-6 bg-[#004ac6] hover:bg-[#003a9e] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 mx-auto cursor-pointer"
            >
              <Plus className="size-4" />
              Create Invoice
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteInvoice}
        title="Delete Invoice"
        description={deleteTarget ? `Are you sure you want to delete invoice ${deleteTarget.invoiceNumber}? This action cannot be undone.` : ''}
        loading={deleting}
      />
    </div>
  );
}