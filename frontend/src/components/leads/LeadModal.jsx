import React, { useState, useEffect } from 'react';
import { leadsApi, authApi } from '../../services/api';
import { X, User, Building, Phone, Mail, Globe, Tag, Sparkles } from 'lucide-react';

export const LeadModal = ({
  lead,
  isOpen,
  onClose,
  onSaved,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    source: 'Website',
    status: 'NEW',
    priority: 'MEDIUM',
    lead_score: 50,
    assigned_to_id: '',
    notes: '',
  });

  const [salespeople, setSalespeople] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchReps = async () => {
      try {
        const res = await authApi.getSalespeople();
        setSalespeople(res.data);
      } catch (e) {
        console.error(e);
      }
    };
    if (isOpen) fetchReps();
  }, [isOpen]);

  useEffect(() => {
    if (lead) {
      setFormData({
        name: lead.name || '',
        phone: lead.phone || '',
        email: lead.email || '',
        company: lead.company || '',
        source: lead.source || 'Website',
        status: lead.status || 'NEW',
        priority: lead.priority || 'MEDIUM',
        lead_score: lead.lead_score || 50,
        assigned_to_id: lead.assigned_to_id || '',
        notes: lead.notes || '',
      });
    } else {
      setFormData({
        name: '',
        phone: '',
        email: '',
        company: '',
        source: 'Website',
        status: 'NEW',
        priority: 'MEDIUM',
        lead_score: 50,
        assigned_to_id: '',
        notes: '',
      });
    }
  }, [lead, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Name and Phone are required');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        ...formData,
        assigned_to_id: formData.assigned_to_id ? Number(formData.assigned_to_id) : null,
      };

      if (lead?.id) {
        await leadsApi.updateLead(lead.id, payload);
      } else {
        await leadsApi.createLead(payload);
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Error saving lead. Please check inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-gray-900 dark:text-white flex flex-col">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-xs">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">{lead ? 'Edit Sales Lead' : 'Add New Sales Lead'}</h3>
              <p className="text-xs text-blue-100 dark:text-slate-400">Enter prospective buyer contact information</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Rajesh Kumar"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 415-555-0199"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="rajesh@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Company / Organization
              </label>
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g. Apex Dynamics Ltd"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Lead Source
              </label>
              <select
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white cursor-pointer"
              >
                <option value="Website">Website</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Inbound">Inbound</option>
                <option value="Referral">Referral</option>
                <option value="Cold Call">Cold Call</option>
                <option value="Ads">Online Ads</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white cursor-pointer"
              >
                <option value="NEW">NEW</option>
                <option value="ASSIGNED">ASSIGNED</option>
                <option value="CALLED">CALLED</option>
                <option value="CONNECTED">CONNECTED</option>
                <option value="INTERESTED">INTERESTED</option>
                <option value="FOLLOW-UP">FOLLOW-UP</option>
                <option value="DEMO">DEMO</option>
                <option value="NEGOTIATION">NEGOTIATION</option>
                <option value="CONVERTED">CONVERTED</option>
                <option value="NOT INTERESTED">NOT INTERESTED</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white cursor-pointer"
              >
                <option value="HIGH">HIGH 🔥</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Assign to Salesperson
              </label>
              <select
                value={formData.assigned_to_id}
                onChange={(e) => setFormData({ ...formData, assigned_to_id: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white cursor-pointer"
              >
                <option value="">-- Unassigned --</option>
                {salespeople.map((rep) => (
                  <option key={rep.id} value={rep.id}>
                    {rep.name} ({rep.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Initial Lead Score (0-100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.lead_score}
                onChange={(e) => setFormData({ ...formData, lead_score: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
              Background Notes / Context
            </label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Key notes regarding buying authority, current CRM pain points..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white resize-none"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-gray-200 dark:border-slate-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : lead ? 'Update Lead' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
