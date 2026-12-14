// The real root layout, with <html>, is app/[locale]/layout.tsx. This one only exists
// so that app/not-found.tsx has a layout for requests that never reach a locale.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children
}
