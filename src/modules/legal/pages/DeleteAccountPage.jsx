import React from 'react';
import DeleteAccountForm from '../components/DeleteAccountForm';

export function DeleteAccountPage() {
  return (
    <div className="min-h-screen lg:h-screen w-full flex items-center justify-center bg-[#f6f4ed] text-[#2c1b15] font-sans antialiased p-3 sm:p-5 relative overflow-x-hidden lg:overflow-y-auto">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(200,138,41,0.10),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(44,27,21,0.06),transparent_45%)]" />

      <main className="relative z-10 w-full max-w-2xl">
        <DeleteAccountForm />
      </main>
    </div>
  );
}

export default DeleteAccountPage;
