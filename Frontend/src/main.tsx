import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider, App as AntApp } from 'antd'
import enUS from 'antd/locale/en_US'
import arEG from 'antd/locale/ar_EG'
import './index.css'
import './i18n/i18n'
import App from './App.tsx'
import { useLangStore } from './store/lang.store'

function Root() {
  const lang = useLangStore((s) => s.lang)
  const isRtl = lang === 'ar'

  return (
    <ConfigProvider
      locale={isRtl ? arEG : enUS}
      direction={isRtl ? 'rtl' : 'ltr'}
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans Arabic', sans-serif",
        },
      }}
    >
      <AntApp>
        <App />
      </AntApp>
    </ConfigProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
