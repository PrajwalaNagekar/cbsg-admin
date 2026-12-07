import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  MapPin,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import { City, State } from 'country-state-city';
import CustomSelect from '../../../components/common/CustomSelect';
import useClickOutside from '../../../hooks/useClickOutside';
import { notify } from '../../../utils/notify';

const RESULT_LIMIT = 80;
const INDIA_STATES = State.getStatesOfCountry('IN');

function CitySearchSelect({ stateIsoCode, stateName, value, onChange }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useClickOutside(rootRef, () => setOpen(false));

  const stateCities = useMemo(() => {
    if (!stateIsoCode) return [];
    return City.getCitiesOfState('IN', stateIsoCode) || [];
  }, [stateIsoCode]);

  const { matches, total, hasExactMatch } = useMemo(() => {
    const term = (value || '').trim().toLowerCase();
    const list = term
      ? stateCities.filter((c) => c.name.toLowerCase().includes(term))
      : stateCities;

    const exact = term
      ? stateCities.some((c) => c.name.toLowerCase() === term)
      : true;

    return {
      matches: list.slice(0, RESULT_LIMIT),
      total: list.length,
      hasExactMatch: exact,
    };
  }, [stateCities, value]);

  const selectCity = (cityName) => {
    onChange(cityName);
    setOpen(false);
  };

  const trimmedQuery = (value || '').trim();

  return (
    <div ref={rootRef} className="relative">
      <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8f8278]" />
      <input
        type="text"
        required
        autoComplete="off"
        placeholder={
          stateName
            ? `Search city in ${stateName} or type manually`
            : 'Select a state first or type city manually'
        }
        value={value}
        onMouseDown={() => setOpen(true)}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        className="w-full pl-9 pr-8 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
      />
      <ChevronDown className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-[#8f8278] pointer-events-none" />

      {open && (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-[#e8e2d5] bg-white shadow-lg">
          <ul className="max-h-52 overflow-y-auto">
            {!stateIsoCode ? (
              <li className="px-3 py-2.5 text-[11px] text-[#8f8278]">
                Select a state above to view its cities, or type a city name manually.
              </li>
            ) : matches.length === 0 ? (
              <li className="px-3 py-2 text-[11px] text-[#8f8278]">
                {trimmedQuery
                  ? `No listed city found in ${stateName}.`
                  : `No cities listed for ${stateName}. Type a city name manually.`}
              </li>
            ) : (
              matches.map((city) => (
                <li key={`${city.name}-${city.stateCode}`}>
                  <button
                    type="button"
                    onClick={() => selectCity(city.name)}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-[#faf7f2] cursor-pointer"
                  >
                    <span className="font-semibold text-[#2c1b15]">{city.name}</span>
                    <span className="shrink-0 text-[11px] text-[#8f8278]">
                      {stateName}
                    </span>
                  </button>
                </li>
              ))
            )}

            {trimmedQuery && !hasExactMatch && (
              <li className="border-t border-[#f2ede4] bg-[#fdfaf4]">
                <button
                  type="button"
                  onClick={() => selectCity(trimmedQuery)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-[11px] font-semibold text-[#9e6212] hover:bg-[#f4ecd8]/60 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>Use manual city: &quot;{trimmedQuery}&quot;</span>
                </button>
              </li>
            )}
          </ul>
          {total > matches.length && (
            <p className="border-t border-[#f2ede4] px-3 py-1.5 text-[10px] text-[#8f8278]">
              Showing {matches.length} of {total} cities in {stateName}. Type to narrow or enter manually.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function AddBranchModal({
  isOpen,
  onClose,
  onAddBranch,
  onUpdateBranch,
  branch = null,
}) {
  const isEdit = Boolean(branch?.id);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState(() => ({
    name: branch?.name || '',
    state: branch?.state || '',
    city: branch?.city || '',
  }));
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const selectedStateObj = useMemo(
    () => INDIA_STATES.find((s) => s.name === formData.state) || null,
    [formData.state]
  );

  const stateOptions = useMemo(
    () => [
      { value: '', label: 'Select state' },
      ...INDIA_STATES.map((s) => ({ value: s.name, label: s.name })),
    ],
    []
  );

  if (!isOpen) return null;

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify.error('Please select an image file (JPEG, PNG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify.error('Branch photo must be under 5 MB.');
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleStateChange = (nextState) => {
    setFormData((prev) => ({
      ...prev,
      state: nextState,
      city: prev.state !== nextState ? '' : prev.city,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.state.trim() || !formData.city.trim()) {
      setError('Branch name, state, and city are required.');
      notify.error('Branch name, state, and city are required.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      let payload;
      if (photoFile) {
        const body = new FormData();
        body.append('name', formData.name.trim());
        body.append('state', formData.state.trim());
        body.append('city', formData.city.trim());
        body.append('photo', photoFile);
        payload = body;
      } else {
        payload = {
          name: formData.name.trim(),
          state: formData.state.trim(),
          city: formData.city.trim(),
        };
      }

      if (isEdit) {
        await onUpdateBranch?.(branch.id, payload);
      } else {
        await onAddBranch?.(payload);
      }

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setFormData({ name: '', state: '', city: '' });
        setPhotoFile(null);
        setPhotoPreview('');
        onClose();
      }, 700);
    } catch (err) {
      const msg =
        err.message || (isEdit ? 'Failed to update branch.' : 'Failed to create branch.');
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayPhoto = photoPreview || branch?.photo || '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-[#e8e2d5] shadow-2xl w-full max-w-lg overflow-visible animate-in fade-in duration-200">
        {/* Header */}
        <div className="p-5 border-b border-[#f2ede4] flex items-center justify-between bg-[#faf8f4] rounded-t-3xl">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#2c1b15] text-[#cca04b] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#2c1b15]">
                {isEdit ? 'Edit branch' : 'Add new branch'}
              </h3>
              <p className="text-[11px] text-[#8f8278]">
                {isEdit
                  ? 'Update branch photo, name, state, or city'
                  : 'Establish new NBFC operational branch office'}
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

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {success ? (
            <div className="py-8 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#e7f7ed] text-[#0d7a3e] flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-[#2c1b15]">
                {isEdit ? 'Branch Updated Successfully' : 'Branch Created Successfully'}
              </h4>
              <p className="text-xs text-[#8f8278]">
                {isEdit
                  ? 'Branch details saved.'
                  : 'Branch ledger and staff mapping initialized.'}
              </p>
            </div>
          ) : (
            <>
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {error}
                </div>
              )}

              {/* Branch Photo */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#efe7d8] bg-[#fcfaf6] p-3">
                <div className="flex items-center gap-3 min-w-0">
                  {displayPhoto ? (
                    <img
                      src={displayPhoto}
                      alt="Branch preview"
                      className="w-12 h-12 rounded-xl object-cover border border-[#e8e2d5] shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#2c1b15] text-[#cca04b] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#2c1b15]">Branch Photo</p>
                    <p className="text-[10px] text-[#8f8278] truncate">
                      {photoFile ? photoFile.name : 'JPEG, PNG, or WebP (max 5 MB)'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#e0cba4] bg-white hover:bg-[#faf7f2] text-[11px] font-semibold text-[#2c1b15] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#9e6212]" />
                    <span>{displayPhoto ? 'Change' : 'Upload'}</span>
                  </button>
                  {photoFile && (
                    <button
                      type="button"
                      onClick={() => {
                        if (photoPreview) URL.revokeObjectURL(photoPreview);
                        setPhotoFile(null);
                        setPhotoPreview('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      title="Remove selected photo"
                      className="p-1.5 rounded-lg text-[#8f8278] hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Branch Name */}
              <div>
                <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                  Branch Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nashik - College Road"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                />
              </div>

              {/* State (All Indian States & UTs) */}
              <div>
                <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                  State *
                </label>
                <CustomSelect
                  variant="surface"
                  value={formData.state}
                  onChange={handleStateChange}
                  ariaLabel="State"
                  options={stateOptions}
                  className="w-full bg-white text-xs"
                />
              </div>

              {/* City (State-based + Manual Entry) */}
              <div>
                <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                  City *
                </label>
                <CitySearchSelect
                  stateIsoCode={selectedStateObj?.isoCode || ''}
                  stateName={selectedStateObj?.name || formData.state}
                  value={formData.city}
                  onChange={(city) => setFormData((prev) => ({ ...prev, city }))}
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[#f2ede4] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-[#e8e2d5] rounded-xl text-xs font-semibold text-[#61554d] hover:bg-[#faf7f2] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#2c1b15] hover:bg-[#432b22] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting
                    ? isEdit
                      ? 'Saving…'
                      : 'Creating…'
                    : isEdit
                    ? 'Save Changes'
                    : 'Confirm & Create'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

export default AddBranchModal;
