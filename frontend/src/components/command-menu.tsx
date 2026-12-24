// if-premium-experience-v1
import { WorkspaceRecordSearch } from '@/features/insurance/WorkspaceExperience'
import React from 'react'
import { useCopilotAccountId } from '@/features/account/AccountGate'
import { useLocale } from '@/i18n/locale'
import { useNavigate } from '@tanstack/react-router'
import { ArrowRight, ChevronRight, Moon, Sun, Calculator, Globe } from 'lucide-react'
import { useSearch } from '@/context/search-provider'
import { useTheme } from '@/context/theme-provider'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { sidebarData } from './layout/data/sidebar-data'
import { ScrollArea } from './ui/scroll-area'

export function CommandMenu() {
  const navigate = useNavigate()
  const account = useCopilotAccountId()
  const { t, language, setLanguage } = useLocale()
  const w = (en: string, az: string, ru: string) => language === 'az' ? az : language === 'ru' ? ru : en
  const { setTheme } = useTheme()
  const { open, setOpen } = useSearch()

  const runCommand = React.useCallback(
    (command: () => unknown) => {
      setOpen(false)
      command()
    },
    [setOpen]
  )

  return (
    <CommandDialog modal open={open} onOpenChange={setOpen} title={w('Command palette', 'Axtarış və əmrlər', 'Палитра команд')} description={w('Search for a command to run...', 'Bölmə və ya əməliyyat axtarın...', 'Найдите раздел или команду...')}>
      <CommandInput placeholder={w('Type a command or search...', 'Əmr və ya bölmə axtar...', 'Введите команду или запрос...')} />
      {open && account && <WorkspaceRecordSearch enabled={open}/>}
      <CommandList>
        <ScrollArea type='hover' className='h-72 pe-1'>
          <CommandEmpty>{w('No results found.', 'Nəticə tapılmadı.', 'Ничего не найдено.')}</CommandEmpty>
          {sidebarData.navGroups.map((group) => (
            <CommandGroup key={group.title} heading={t(group.title)}>
              {group.items.map((navItem, i) => {
                if (navItem.url)
                  return (
                    <CommandItem
                      key={`${navItem.url}-${i}`}
                      value={t(navItem.title)}
                      keywords={[navItem.title]}
                      onSelect={() => {
                        runCommand(() => navigate({ to: navItem.url }))
                      }}
                    >
                      <div className='flex size-4 items-center justify-center'>
                        <ArrowRight className='size-2 text-muted-foreground/80' />
                      </div>
                      {t(navItem.title)}
                    </CommandItem>
                  )

                return navItem.items?.map((subItem, i) => (
                  <CommandItem
                    key={`${t(navItem.title)}-${subItem.url}-${i}`}
                    value={`${t(navItem.title)}-${subItem.url}`}
                    onSelect={() => {
                      runCommand(() => navigate({ to: subItem.url }))
                    }}
                  >
                    <div className='flex size-4 items-center justify-center'>
                      <ArrowRight className='size-2 text-muted-foreground/80' />
                    </div>
                    {t(navItem.title)} <ChevronRight /> {t(subItem.title)}
                  </CommandItem>
                ))
              })}
            </CommandGroup>
          ))}
          <CommandGroup heading={t('Platform')}>
            {!account && <CommandItem value={t('Calculator')} onSelect={() => runCommand(() => navigate({ to: '/calculator' }))}><ArrowRight />{t('Calculator')}</CommandItem>}
            <CommandItem value={t('About us')} onSelect={() => runCommand(() => navigate({ to: '/about' }))}><ArrowRight />{t('About us')}</CommandItem>
            <CommandItem value={t('Settings')} onSelect={() => runCommand(() => navigate({ to: '/settings' }))}><ArrowRight />{t('Settings')}</CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading={w('Quick actions','Sürətli əməliyyatlar','Быстрые действия')}>
            <CommandItem value="quote calculator quick action" keywords={[w('Calculate premium','Sığorta haqqını hesabla','Рассчитать премию')]} onSelect={()=>runCommand(()=>navigate({to:'/calculator'}))}><Calculator/>{w('Calculate premium','Sığorta haqqını hesabla','Рассчитать премию')}</CommandItem>
            <CommandItem value="language az" keywords={['Azərbaycan','Azerbaijani']} onSelect={()=>runCommand(()=>setLanguage('az'))}><Globe/>Azərbaycan dili</CommandItem>
            <CommandItem value="language en" keywords={['English']} onSelect={()=>runCommand(()=>setLanguage('en'))}><Globe/>English</CommandItem>
            <CommandItem value="language ru" keywords={['Русский','Russian']} onSelect={()=>runCommand(()=>setLanguage('ru'))}><Globe/>Русский</CommandItem>
          </CommandGroup>
          <CommandSeparator/>
          <CommandGroup heading={w('Theme','Görünüş','Тема')}>
            <CommandItem value={t('Light')} keywords={['Light']} onSelect={() => runCommand(() => setTheme('light'))}>
              <Sun /> <span>{t('Light')}</span>
            </CommandItem>
            <CommandItem value={t('Dark')} keywords={['Dark']} onSelect={() => runCommand(() => setTheme('dark'))}>
              <Moon className='scale-90' />
              <span>{t('Dark')}</span>
            </CommandItem>
          </CommandGroup>
        </ScrollArea>
      </CommandList>
    </CommandDialog>
  )
}
