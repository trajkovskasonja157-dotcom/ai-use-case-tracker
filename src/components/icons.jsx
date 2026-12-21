// Shared icons. They are decorative, so screen readers skip them.
// Set the size and color with Tailwind classes, for example "size-8 text-royal".

function OutlineIcon({ className, children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  )
}

export function DocumentPencilIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <path d="M17 8.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5" />
      <path d="M6.5 7.5h7M6.5 11.5h5M6.5 15.5h3" />
      <path d="m13 20.5.8-3.3 5.6-5.6a1.6 1.6 0 0 1 2.3 2.3l-5.6 5.6-3.1 1Z" />
    </OutlineIcon>
  )
}

export function UserIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </OutlineIcon>
  )
}

export function ClockIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </OutlineIcon>
  )
}

export function BuildingIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <path d="M4.5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 14.5 5v15.5" />
      <path d="M14.5 9.5H18a1.5 1.5 0 0 1 1.5 1.5v9.5M3 20.5h18" />
      <path d="M8 7.5h3M8 11h3M8 14.5h3" />
    </OutlineIcon>
  )
}

export function FunnelIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <path d="M3.5 5h17l-6.5 7.5v6l-4 2v-8L3.5 5Z" />
    </OutlineIcon>
  )
}

export function ClipboardCheckIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <path d="M8.5 4.5H6a1.5 1.5 0 0 0-1.5 1.5v13.5A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V6A1.5 1.5 0 0 0 18 4.5h-2.5" />
      <rect x="8.5" y="2.5" width="7" height="4" rx="1" />
      <path d="m8.75 13.5 2.25 2.25 4.25-4.5" />
    </OutlineIcon>
  )
}

export function BarChartIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <rect x="3" y="14.5" width="4" height="6.5" rx="1" />
      <rect x="10" y="9" width="4" height="12" rx="1" />
      <rect x="17" y="3" width="4" height="18" rx="1" />
    </OutlineIcon>
  )
}

export function ArrowRightIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <path d="M4 12h15.5M13.5 6l6 6-6 6" />
    </OutlineIcon>
  )
}

export function AlertCircleIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </OutlineIcon>
  )
}

export function ArrowUpRightIcon({ className }) {
  return (
    <OutlineIcon className={className}>
      <path d="M6 18 18 6M8.5 6H18v9.5" />
    </OutlineIcon>
  )
}

export function LogoIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="1" y="14" width="6" height="8" rx="1.5" />
      <rect x="9" y="8" width="6" height="14" rx="1.5" />
      <rect x="17" y="2" width="6" height="20" rx="1.5" />
    </svg>
  )
}

export function GitHubIcon({ className }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  )
}
