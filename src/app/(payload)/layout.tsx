import configPromise from '@payload-config'
import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts'
import React from 'react'

import '@payloadcms/next/css'
import { importMap } from './admin/importMap'

type Args = {
  children: React.ReactNode
}

// @ts-ignore - handleServerFunctions type doesn't match expected type but works at runtime
const Layout = ({ children }: Args) => {
  return (
    <RootLayout 
      importMap={importMap} 
      config={configPromise}
      serverFunction={handleServerFunctions as any}
    >
      {children}
    </RootLayout>
  )
}

export default Layout