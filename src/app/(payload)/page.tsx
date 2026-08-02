import { redirect } from 'next/navigation'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

const Page = async () => {
  const config = await configPromise
  const payload = await getPayload({ config })
  
  // Redirect to admin dashboard
  redirect('/admin')
}

export default Page
