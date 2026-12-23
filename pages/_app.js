import '@/css/tailwind.css'
import '@/css/prism.css'
import 'katex/dist/katex.css'

import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/jetbrains-mono/600.css'
import '@fontsource/jetbrains-mono/700.css'

import { useEffect } from 'react'
import { ThemeProvider } from 'next-themes'
import Head from 'next/head'

import siteMetadata from '@/data/siteMetadata'
import Analytics from '@/components/analytics'
import LayoutWrapper from '@/components/LayoutWrapper'
import { ClientReload } from '@/components/ClientReload'
import { SWInstall } from '@/components/SWInstall'
import { AdblockDetector } from 'adblock-detector'
import { Ads } from '@/components/Ads'
import { isAdFree } from '@/lib/ads'
import { captureFirstTouch } from '@/lib/report-lead'

const isDevelopment = process.env.NODE_ENV === 'development'
const isSocket = process.env.SOCKET

export default function App({ Component, pageProps: { ...pageProps }, router }) {
  const adFree = isAdFree(router.asPath)
  const adbDetector = new AdblockDetector()
  const userHasAdblock = adbDetector.detect()

  // Remember the campaign of the first page of the visit for the lead forms.
  useEffect(() => {
    captureFirstTouch()
  }, [])

  // The ad script stays in memory after a client-side navigation from an ad page.
  useEffect(() => {
    window.adsbygoogle = window.adsbygoogle || []
    window.adsbygoogle.pauseAdRequests = adFree ? 1 : 0
  }, [adFree])

  return (
    <ThemeProvider attribute="class" defaultTheme={siteMetadata.theme}>
      <Head>
        <meta content="width=device-width, initial-scale=1" name="viewport" />
      </Head>
      {isDevelopment && isSocket && <ClientReload />}
      {!isDevelopment && <SWInstall />}
      <Analytics />
      <LayoutWrapper>
        {userHasAdblock && !adFree ? <Ads /> : ''}
        <Component {...pageProps} />
      </LayoutWrapper>
    </ThemeProvider>
  )
}
