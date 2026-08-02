'use client'

import React from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html>
      <body>
        <div style={{ padding: '40px', fontFamily: 'system-ui, sans-serif' }}>
          <h2>Something went wrong!</h2>
          <p>{error.message}</p>
          <button onClick={reset} style={{ marginTop: '20px', padding: '10px 20px' }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
