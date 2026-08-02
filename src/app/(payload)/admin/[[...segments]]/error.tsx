'use client'

import React from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div style={{ padding: '40px', fontFamily: 'system-ui, sans-serif' }}>
      <h2>Admin Error</h2>
      <p>{error.message}</p>
      <button onClick={reset} style={{ marginTop: '20px', padding: '10px 20px' }}>
        Try again
      </button>
    </div>
  )
}
