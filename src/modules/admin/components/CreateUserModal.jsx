import React, { useState } from 'react';
import { Check, UserPlus, X } from 'lucide-react';
import SideDrawer from '../../../components/common/SideDrawer';
import PageAccessSelector from './PageAccessSelector';
import { normalizePermissions } from '../services/users.service';
import { notify } from '../../../utils/notify';

const emptyForm = () => ({
  name: '',
  email: '',
  phone: '',
  password: '',
  role: '',
  permissions: normalizePermissions(),
});

export function CreateUserModal({ isOpen, onClose, onAddUser }) {
  const [formData, setFormData] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const role = formData.role.trim();

    if (!name || !email || !phone || !formData.password || !role) {
      setError('All required fields must be filled.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onAddUser({
        name,
        email,
        phone,
        password: formData.password,
        role,
        permissions: formData.permissions,
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setFormData(emptyForm());
        onClose();
      }, 700);
    } catch (err) {
      const msg = err.message || 'Failed to create staff user.';
      setError(msg);
      notify.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SideDrawer
      isOpen={isOpen}
      onClose={onClose}
      width="xl"
      showClose={false}
      bodyClassName="p-5 sm:p-6 space-y-4 text-xs"
      header={
        <div className="px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#2c1b15] text-[#cca04b] flex items-center justify-center shrink-0">
              <UserPlus className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#2c1b15]">Create staff user</h3>
              <p className="text-[11px] text-[#8f8278]">
                Assign custom role string and page permissions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#ede7dc] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      }
      footer={
        success ? null : (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#e8e2d5] bg-white rounded-xl text-xs font-semibold text-[#61554d] hover:bg-[#faf7f2] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-user-form"
              disabled={isSubmitting}
              className="px-5 py-2 bg-[#2c1b15] hover:bg-[#432b22] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Creating…' : 'Confirm & Create'}
            </button>
          </div>
        )
      }
    >
      {success ? (
        <div className="p-8 text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-[#e7f7ed] text-[#0d7a3e] flex items-center justify-center mx-auto">
            <Check className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-[#2c1b15]">User Created Successfully</h4>
          <p className="text-xs text-[#8f8278]">Staff user saved to database.</p>
        </div>
      ) : (
        <form id="create-user-form" onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Joshi"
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
                placeholder="name@cbsgfinancial.in"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                placeholder="10-digit mobile"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
                placeholder="e.g. Verifier, Sub-admin"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                Login Password *
              </label>
              <input
                type="password"
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
              />
            </div>
          </div>

          <PageAccessSelector
            value={formData.permissions}
            onChange={(permissions) =>
              setFormData((prev) => ({ ...prev, permissions }))
            }
          />
        </form>
      )}
    </SideDrawer>
  );
}

export default CreateUserModal;
