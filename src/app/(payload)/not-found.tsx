import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{ padding: '40px', fontFamily: 'system-ui, sans-serif' }}>
      <h2>Not Found</h2>
      <p>Could not find requested resource</p>
      <Link href="/admin" style={{ color: 'blue', textDecoration: 'underline' }}>
        Go to Admin Dashboard
      </Link>
    </div>
  )
}
