'use client'

import NextError from 'next/error'

/** 404 for requests outside any locale (the middleware routes every page into one). */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <NextError statusCode={404} />
      </body>
    </html>
  )
}
