import React, { useState } from 'react';
import { Code2, CreditCard, MessageSquare, Server } from 'lucide-react';
import MessageDevPanel from '../components/MessageDevPanel';
import PaymentDevPanel from '../components/PaymentDevPanel';
import SystemDevPanel from '../components/SystemDevPanel';

const DEV_BOXES = [
  {
    id: 'message',
    title: 'Message / Notification',
    description: 'Send broadcast, topic, or single-user FCM push & debug timing',
    icon: MessageSquare,
    badge: 'FCM Push',
  },
  {
    id: 'payment',
    title: 'Payment / Transactions',
    description: 'Inspect deposits, withdrawals, settlements & send payment alerts',
    icon: CreditCard,
    badge: 'Transactions',
  },
  {
    id: 'system',
    title: 'System / API Health',
    description: 'Check backend connectivity, response latency & Firebase status',
    icon: Server,
    badge: 'Diagnostics',
  },
];

export function DevPage() {
  const [activeBox, setActiveBox] = useState('message');

  return (
    <div className="min-h-screen bg-[#faf7f0] p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-[#2c1b15]">
              Developer Tools Workspace
            </h1>
            <p className="text-xs text-[#7a6e67]">
              Select a box below to open its testing &amp; debugging tools
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2c1b15] text-xs font-semibold text-[#fbd398]">
            <Code2 className="w-3.5 h-3.5" />
            <span>/dev</span>
          </span>
        </div>

        {/* Selectable Tool Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {DEV_BOXES.map((box) => {
            const Icon = box.icon;
            const isSelected = activeBox === box.id;

            return (
              <button
                key={box.id}
                type="button"
                onClick={() => setActiveBox(box.id)}
                aria-pressed={isSelected}
                className={`text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#2c1b15] text-white border-[#2c1b15] shadow-md ring-2 ring-[#c88a29]/40'
                    : 'bg-white text-[#2c1b15] border-[#e8e2d5] hover:border-[#c88a29] hover:bg-[#fcfaf5]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isSelected
                        ? 'bg-white/10 text-[#f5bc5b]'
                        : 'bg-[#fef1db] text-[#9e6212]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isSelected
                        ? 'bg-[#c88a29] text-[#2c1b15]'
                        : 'bg-[#f3efe6] text-[#5a4e42]'
                    }`}
                  >
                    {box.badge}
                  </span>
                </div>

                <h2 className="text-sm font-bold">{box.title}</h2>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isSelected ? 'text-white/75' : 'text-[#7a6e67]'
                  }`}
                >
                  {box.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Box Content */}
        {activeBox === 'message' && <MessageDevPanel />}
        {activeBox === 'payment' && <PaymentDevPanel />}
        {activeBox === 'system' && <SystemDevPanel />}
      </div>
    </div>
  );
}

export default DevPage;
