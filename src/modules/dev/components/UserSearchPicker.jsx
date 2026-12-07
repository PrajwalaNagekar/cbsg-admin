import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, UserCheck, X } from 'lucide-react';
import { notificationsService } from '../../notifications/services/notifications.service';

export function UserSearchPicker({
  value,
  onChange,
  accountModelFilter = '',
  placeholder = 'Search by name, phone, or employee ID...',
  idPlaceholder = 'Paste User ID or EM0001...',
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    let active = true;

    notificationsService
      .getTargetAgents()
      .then((rows) => {
        if (active) setAgents(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (active) setAgents([]);
      })
      .finally(() => {
        if (active) setLoadingAgents(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    notificationsService
      .getTargetCustomers(debouncedSearch)
      .then((rows) => {
        if (active) setCustomers(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (active) setCustomers([]);
      })
      .finally(() => {
        if (active) setLoadingCustomers(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch]);

  const results = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const items = [];

    if (!accountModelFilter || accountModelFilter === 'Customer') {
      customers.forEach((c) => {
        const id = c.id || c._id;
        if (!id) return;
        items.push({
          id,
          model: 'Customer',
          name: c.name || 'Unnamed Customer',
          phone: c.phone || '',
          subLabel: c.phone || id,
        });
      });
    }

    if (!accountModelFilter || accountModelFilter === 'Agent') {
      agents.forEach((a) => {
        const id = a.id || a._id;
        if (!id) return;
        const haystack = `${a.name || ''} ${a.phone || ''} ${a.employeeId || ''} ${id}`.toLowerCase();
        if (query && !haystack.includes(query)) return;
        items.push({
          id,
          model: 'Agent',
          name: a.name || 'Unnamed Agent',
          phone: a.phone || '',
          subLabel: [a.employeeId, a.phone].filter(Boolean).join(' · ') || id,
        });
      });
    }

    return items.slice(0, 20);
  }, [customers, agents, searchTerm, accountModelFilter]);

  const handleSelect = (person) => {
    setSelectedPerson(person);
    setSearchTerm(person.name);
    setDropdownOpen(false);
    onChange(person.id, person);
  };

  const handleClear = () => {
    setSelectedPerson(null);
    setSearchTerm('');
    setDropdownOpen(false);
    onChange('', null);
  };

  const isLoading = loadingCustomers || loadingAgents;

  return (
    <div className="space-y-2.5 text-xs">
      {/* Search by Name */}
      <div className="relative">
        <label className="block font-bold text-[#2c1b15] mb-1">
          Search User by Name / Phone
        </label>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#7a6e67] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onFocus={() => setDropdownOpen(true)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setDropdownOpen(true);
              if (selectedPerson && e.target.value !== selectedPerson.name) {
                setSelectedPerson(null);
              }
            }}
            placeholder={placeholder}
            className="w-full pl-8 pr-8 py-2 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
          />
          {(searchTerm || value) && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear selected user"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7a6e67] hover:text-[#2c1b15] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {dropdownOpen && (
          <div className="mt-1 max-h-52 overflow-y-auto rounded-xl border border-[#ded8cb] bg-white shadow-lg divide-y divide-[#f3efe6]">
            <div className="px-3 py-1.5 bg-[#faf7f0] flex items-center justify-between text-[10px] font-semibold text-[#7a6e67]">
              <span>
                {isLoading ? 'Searching users...' : `${results.length} match(es)`}
              </span>
              <button
                type="button"
                onClick={() => setDropdownOpen(false)}
                className="text-[#9e6212] hover:underline cursor-pointer"
              >
                Close
              </button>
            </div>

            {isLoading && results.length === 0 ? (
              <div className="p-3 flex items-center justify-center gap-2 text-[#7a6e67]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Loading users...</span>
              </div>
            ) : results.length === 0 ? (
              <div className="p-3 text-center text-[#7a6e67]">
                No matching customer or agent found.
              </div>
            ) : (
              results.map((person) => {
                const isActive = value === person.id;
                return (
                  <button
                    key={`${person.model}-${person.id}`}
                    type="button"
                    onClick={() => handleSelect(person)}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isActive ? 'bg-[#fef6e7]' : 'hover:bg-[#fcfaf5]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#2c1b15] truncate">
                        {person.name}
                      </div>
                      <div className="text-[10px] text-[#7a6e67] truncate">
                        {person.subLabel}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f3efe6] text-[#5a4e42] shrink-0">
                      {person.model}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {selectedPerson && (
        <div className="px-3 py-2 rounded-xl bg-[#e7f7ed] border border-[#bfe6cd] text-[#0f7642] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <UserCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="font-bold truncate">
              {selectedPerson.name} ({selectedPerson.model})
            </span>
          </div>
          <span className="font-mono text-[10px] shrink-0">
            {selectedPerson.id}
          </span>
        </div>
      )}

      {/* Direct User ID input */}
      <div>
        <label className="block font-bold text-[#2c1b15] mb-1">
          User ID (Customer / Agent ID)
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setSelectedPerson(null);
            onChange(e.target.value, null);
          }}
          placeholder={idPlaceholder}
          className="w-full px-3 py-2 rounded-xl border border-[#ded8cb] bg-[#faf7f0] font-mono text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
          required
        />
      </div>
    </div>
  );
}

export default UserSearchPicker;

