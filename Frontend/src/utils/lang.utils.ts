import { useLangStore } from '../store/lang.store'

export function useLocalName() {
  const lang = useLangStore((s) => s.lang)
  return (nameEn: string | null | undefined, nameAr: string | null | undefined): string => {
    if (lang === 'ar') return nameAr || nameEn || ''
    return nameEn || nameAr || ''
  }
}
