import React, { useState } from 'react';
import { Check, UserCheck, X } from 'lucide-react';
import CustomSelect from '../../../components/common/CustomSelect';
import PageAccessSelector from './PageAccessSelector';
import {
  ADMIN_PAGE_GROUPS,
  normalizePermissions,
  summarizePermissions,
} from '../services/users.service';

export function EditUserModal({ isOpen, onClose, user, onUpdateUser }) {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || '',
    permissions: normalizePermissions(user?.permissions),
    status: user?.status || 'Active',
  });
  const [success, setSuccess] = useState(false);

  if (!isOpen || !user) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const { summary } = summarizePermissions(formData.permissions);
    const modules = ADMIN_PAGE_GROUPS.filter((g) =>
      g.pages.some(
        (p) => formData.permissions[p.id]?.view || formData.permissions[p.id]?.edit
      )
    ).map((g) => g.group);

    onUpdateUser(user.id, {
      ...formData,
      role: formData.role.trim(),
      pageAccess: summary,
      modules,
    });
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-[#e8e2d5] shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
        <div className="p-5 border-b border-[#f2ede4] flex items-center justify-between bg-[#faf8f4] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#2c1b15] text-[#cca04b] flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#2c1b15]">Edit staff user</h3>
              <p className="text-[11px] text-[#8f8278]">
                Update role and page access permissions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#ede7dc] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 text-xs">
          {success ? (
            <div className="p-8 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#e7f7ed] text-[#0d7a3e] flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-[#2c1b15]">Staff User Updated</h4>
              <p className="text-xs text-[#8f8278]">Role permissions modified successfully.</p>
            </div>
          ) : (
            <>
              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                      Official Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                      Assigned Role *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sub-admin, Branch Manager, Verifier"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                      Account Status
                    </label>
                    <CustomSelect
                      variant="surface"
                      value={formData.status}
                      onChange={(status) => setFormData({ ...formData, status })}
                      ariaLabel="Account Status"
                      options={['Active', 'Disabled']}
                      className="w-full bg-white text-xs"
                    />
                  </div>
                </div>

                <PageAccessSelector
                  value={formData.permissions}
                  onChange={(permissions) =>
                    setFormData((prev) => ({ ...prev, permissions }))
                  }
                />
              </div>

              <div className="px-6 py-4 border-t border-[#f2ede4] bg-[#faf8f4] flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-[#e8e2d5] bg-white rounded-xl text-xs font-semibold text-[#61554d] hover:bg-[#faf7f2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#2c1b15] hover:bg-[#432b22] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

export default EditUserModal;
