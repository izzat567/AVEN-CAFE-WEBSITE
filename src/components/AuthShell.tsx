import React from 'react';

interface AuthShellProps {
  children: React.ReactNode;
}

export const AuthShell: React.FC<AuthShellProps> = ({ children }) => {
  return (
    <div className="bg-primary-container font-body-md text-body-md text-on-primary min-h-[calc(100vh-5rem)] flex flex-col justify-between relative overflow-x-hidden">
      {/* Ambient Botanical Motifs */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-24 -left-24 w-96 h-96 text-on-primary-container opacity-10"
      >
        <svg className="w-full h-full" fill="currentColor" viewBox="0 0 200 200">
          <path d="M100 10C140 10 185 55 185 115C185 160 145 190 100 190C55 190 15 160 15 115C15 55 60 10 100 10ZM100 35C98 75 98 135 100 175C102 135 102 75 100 35Z" />
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-28 -right-24 w-[28rem] h-[28rem] text-on-primary-container opacity-10 rotate-45"
      >
        <svg className="w-full h-full" fill="currentColor" viewBox="0 0 200 200">
          <path d="M100 10C140 10 185 55 185 115C185 160 145 190 100 190C55 190 15 160 15 115C15 55 60 10 100 10ZM100 35C98 75 98 135 100 175C102 135 102 75 100 35Z" />
        </svg>
      </div>

      <div className="flex-1 flex items-center justify-center w-full px-margin lg:px-margin-desktop py-space-xl relative z-10">
        {children}
      </div>
    </div>
  );
};
