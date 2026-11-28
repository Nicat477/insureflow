import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, LogOut } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { ArrowRight, CheckCircle2, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, ShieldCheck, UserRound, AlertCircle } from 'lucide-react'
import { getAccountClient } from './account-client'
import { useLocale, LanguageSwitcher } from '@/i18n/locale'
import { ThemeSwitch } from '@/components/theme-switch'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import './account.css'
type Mode = 'login' | 'register' | 'forgot' | 'reset'
const AccountContext = createContext<{client: SupabaseClient | null; session: Session | null}>({client:null,session:null})
const words = {
  login:['Daxil ol','Sign in','Ð’Ð¾Ð¹Ñ‚Ð¸'], register:['Hesab yarat','Create account','Ð¡Ð¾Ð·Ð´Ð°Ñ‚ÑŒ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚'], forgot:['Parolu unutmusunuz?','Forgot password?','Ð—Ð°Ð±Ñ‹Ð»Ð¸ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ?'], reset:['Yeni parol','New password','ÐÐ¾Ð²Ñ‹Ð¹ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ'], email:['Email Ã¼nvanÄ±','Email address','Ð­Ð»ÐµÐºÑ‚Ñ€Ð¾Ð½Ð½Ð°Ñ Ð¿Ð¾Ñ‡Ñ‚Ð°'], password:['Parol','Password','ÐŸÐ°Ñ€Ð¾Ð»ÑŒ'], confirm:['Parolu tÉ™sdiqlÉ™','Confirm password','ÐŸÐ¾Ð´Ñ‚Ð²ÐµÑ€Ð´Ð¸Ñ‚Ðµ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ'], mismatch:['Parollar eyni deyil.','Passwords do not match.','ÐŸÐ°Ñ€Ð¾Ð»Ð¸ Ð½Ðµ ÑÐ¾Ð²Ð¿Ð°Ð´Ð°ÑŽÑ‚.'], sent:['Email qutunu yoxla','Check your email','ÐŸÑ€Ð¾Ð²ÐµÑ€ÑŒÑ‚Ðµ Ð¿Ð¾Ñ‡Ñ‚Ñƒ'], failure:['ÆmÉ™liyyat alÄ±nmadÄ±. MÉ™lumatlarÄ± yoxla vÉ™ yenidÉ™n cÉ™hd et.','Unable to complete this action. Check your details and retry.','ÐÐµ ÑƒÐ´Ð°Ð»Ð¾ÑÑŒ Ð²Ñ‹Ð¿Ð¾Ð»Ð½Ð¸Ñ‚ÑŒ Ð´ÐµÐ¹ÑÑ‚Ð²Ð¸Ðµ. ÐŸÑ€Ð¾Ð²ÐµÑ€ÑŒÑ‚Ðµ Ð´Ð°Ð½Ð½Ñ‹Ðµ Ð¸ Ð¿Ð¾Ð²Ñ‚Ð¾Ñ€Ð¸Ñ‚Ðµ.'], waiting:['YÃ¼klÉ™nirâ€¦','Loadingâ€¦','Ð—Ð°Ð³Ñ€ÑƒÐ·ÐºÐ°â€¦'], retry:['YenidÉ™n cÉ™hd et','Retry','ÐŸÐ¾Ð²Ñ‚Ð¾Ñ€Ð¸Ñ‚ÑŒ'], logout:['Ã‡Ä±xÄ±ÅŸ','Sign out','Ð’Ñ‹Ð¹Ñ‚Ð¸'], subtitle:['ÅžÉ™xsi sÄ±ÄŸorta demo mÉ™kanÄ±n','Your personal insurance demo workspace','Ð’Ð°ÑˆÐµ Ð»Ð¸Ñ‡Ð½Ð¾Ðµ Ð´ÐµÐ¼Ð¾-Ð¿Ñ€Ð¾ÑÑ‚Ñ€Ð°Ð½ÑÑ‚Ð²Ð¾'], note:['YalnÄ±z uydurma sÄ±ÄŸorta mÉ™lumatlarÄ±ndan istifadÉ™ et.','Use fictional insurance records only.','Ð˜ÑÐ¿Ð¾Ð»ÑŒÐ·ÑƒÐ¹Ñ‚Ðµ Ñ‚Ð¾Ð»ÑŒÐºÐ¾ Ð²Ñ‹Ð¼Ñ‹ÑˆÐ»ÐµÐ½Ð½Ñ‹Ðµ ÑÑ‚Ñ€Ð°Ñ…Ð¾Ð²Ñ‹Ðµ Ð´Ð°Ð½Ð½Ñ‹Ðµ.'], save:['Parolu yenilÉ™','Update password','ÐžÐ±Ð½Ð¾Ð²Ð¸Ñ‚ÑŒ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ'], send:['BÉ™rpa linki gÃ¶ndÉ™r','Send reset link','ÐžÑ‚Ð¿Ñ€Ð°Ð²Ð¸Ñ‚ÑŒ ÑÑÑ‹Ð»ÐºÑƒ'], profile:['Hesab','Account','ÐÐºÐºÐ°ÑƒÐ½Ñ‚'], name:['Ad vÉ™ soyad','Full name','Ð˜Ð¼Ñ Ð¸ Ñ„Ð°Ð¼Ð¸Ð»Ð¸Ñ'],
  google:['Google ilÉ™ davam et','Continue with Google','ÐŸÑ€Ð¾Ð´Ð¾Ð»Ð¶Ð¸Ñ‚ÑŒ Ñ Google'], googleHint:['Google ilÉ™ hesab yaratmaq vÉ™ daxil olmaq Ã¼Ã§Ã¼n InsureFlow tÉ™sdiq mÉ™ktubu lazÄ±m deyil.','Create an account or sign in with Google without an InsureFlow confirmation email.','Ð”Ð»Ñ Ñ€ÐµÐ³Ð¸ÑÑ‚Ñ€Ð°Ñ†Ð¸Ð¸ Ð¸Ð»Ð¸ Ð²Ñ…Ð¾Ð´Ð° Ñ‡ÐµÑ€ÐµÐ· Google Ð¿Ð¸ÑÑŒÐ¼Ð¾ Ð¾Ñ‚ InsureFlow Ð½Ðµ Ñ‚Ñ€ÐµÐ±ÑƒÐµÑ‚ÑÑ.'], orEmail:['vÉ™ ya email ilÉ™','or use email','Ð¸Ð»Ð¸ Ñ‡ÐµÑ€ÐµÐ· email'], oauthError:['Google ilÉ™ giriÅŸ tamamlanmadÄ±. YenidÉ™n cÉ™hd et.','Google sign-in could not be completed. Please try again.','ÐÐµ ÑƒÐ´Ð°Ð»Ð¾ÑÑŒ Ð²Ð¾Ð¹Ñ‚Ð¸ Ñ‡ÐµÑ€ÐµÐ· Google. ÐŸÐ¾Ð¿Ñ€Ð¾Ð±ÑƒÐ¹Ñ‚Ðµ ÑÐ½Ð¾Ð²Ð°.'],
  hero:['SÄ±ÄŸortanÄ±n rÉ™qÉ™msal gÉ™lÉ™cÉ™yi.','A digital future for insurance.','Ð¦Ð¸Ñ„Ñ€Ð¾Ð²Ð¾Ðµ Ð±ÑƒÐ´ÑƒÑ‰ÐµÐµ ÑÑ‚Ñ€Ð°Ñ…Ð¾Ð²Ð°Ð½Ð¸Ñ.'], heroText:['MÃ¼ÅŸtÉ™rilÉ™r, sÄ±ÄŸorta mÃ¼qavilÉ™lÉ™ri vÉ™ mÃ¼raciÉ™tlÉ™r â€” bir tÉ™hlÃ¼kÉ™siz demo iÅŸ mÉ™kanÄ±nda.','Customers, policies and applications in one secure demo workspace.','ÐšÐ»Ð¸ÐµÐ½Ñ‚Ñ‹, Ð¿Ð¾Ð»Ð¸ÑÑ‹ Ð¸ Ð·Ð°ÑÐ²ÐºÐ¸ Ð² Ð¾Ð´Ð½Ð¾Ð¼ Ð·Ð°Ñ‰Ð¸Ñ‰Ñ‘Ð½Ð½Ð¾Ð¼ Ð´ÐµÐ¼Ð¾-Ð¿Ñ€Ð¾ÑÑ‚Ñ€Ð°Ð½ÑÑ‚Ð²Ðµ.'], badge:['RÆQÆMSAL SIÄžORTA PLATFORMASI','DIGITAL INSURANCE PLATFORM','Ð¦Ð˜Ð¤Ð ÐžÐ’ÐÐ¯ Ð¡Ð¢Ð ÐÐ¥ÐžÐ’ÐÐ¯ ÐŸÐ›ÐÐ¢Ð¤ÐžÐ ÐœÐ'], private:['ÅžÉ™xsi iÅŸ mÉ™kanÄ±','Personal workspace','Ð›Ð¸Ñ‡Ð½Ð¾Ðµ Ð¿Ñ€Ð¾ÑÑ‚Ñ€Ð°Ð½ÑÑ‚Ð²Ð¾'], cloud:['Buludda saxlanma','Cloud persistence','Ð¥Ñ€Ð°Ð½ÐµÐ½Ð¸Ðµ Ð² Ð¾Ð±Ð»Ð°ÐºÐµ'], welcome:['YenidÉ™n xoÅŸ gÃ¶rdÃ¼k','Welcome back','Ð¡ Ð²Ð¾Ð·Ð²Ñ€Ð°Ñ‰ÐµÐ½Ð¸ÐµÐ¼'], start:['Ä°ÅŸ mÉ™kanÄ±nÄ± yarat','Create your workspace','Ð¡Ð¾Ð·Ð´Ð°Ð¹Ñ‚Ðµ ÑÐ²Ð¾Ñ‘ Ð¿Ñ€Ð¾ÑÑ‚Ñ€Ð°Ð½ÑÑ‚Ð²Ð¾'], forgotTitle:['Parolu bÉ™rpa et','Reset your password','Ð’Ð¾ÑÑÑ‚Ð°Ð½Ð¾Ð²Ð»ÐµÐ½Ð¸Ðµ Ð¿Ð°Ñ€Ð¾Ð»Ñ'], resetTitle:['Yeni parol tÉ™yin et','Set a new password','Ð£ÑÑ‚Ð°Ð½Ð¾Ð²Ð¸Ñ‚Ðµ Ð½Ð¾Ð²Ñ‹Ð¹ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ'], loginText:['Davam etmÉ™k Ã¼Ã§Ã¼n hesabÄ±na daxil ol.','Sign in to continue to your workspace.','Ð’Ð¾Ð¹Ð´Ð¸Ñ‚Ðµ, Ñ‡Ñ‚Ð¾Ð±Ñ‹ Ð¿Ñ€Ð¾Ð´Ð¾Ð»Ð¶Ð¸Ñ‚ÑŒ.'], registerText:['ÅžÉ™xsi hesabÄ±nÄ± yarat vÉ™ demo funksiyalarÄ±nÄ± sÄ±na.','Create an account and explore the demo features.','Ð¡Ð¾Ð·Ð´Ð°Ð¹Ñ‚Ðµ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚ Ð¸ Ð¸Ð·ÑƒÑ‡Ð¸Ñ‚Ðµ Ð²Ð¾Ð·Ð¼Ð¾Ð¶Ð½Ð¾ÑÑ‚Ð¸ Ð´ÐµÐ¼Ð¾.'], forgotText:['Email Ã¼nvanÄ±nÄ± daxil et. UyÄŸun hesab varsa, bÉ™rpa linki gÃ¶ndÉ™rilÉ™cÉ™k.','Enter your email. If eligible, a recovery link will be sent.','Ð’Ð²ÐµÐ´Ð¸Ñ‚Ðµ Ð¿Ð¾Ñ‡Ñ‚Ñƒ. Ð•ÑÐ»Ð¸ Ð²Ð¾Ð·Ð¼Ð¾Ð¶Ð½Ð¾, Ð±ÑƒÐ´ÐµÑ‚ Ð¾Ñ‚Ð¿Ñ€Ð°Ð²Ð»ÐµÐ½Ð° ÑÑÑ‹Ð»ÐºÐ°.'], resetText:['Minimum 12 simvoldan ibarÉ™t yeni parol seÃ§.','Choose a new password with at least 12 characters.','Ð’Ñ‹Ð±ÐµÑ€Ð¸Ñ‚Ðµ Ð½Ð¾Ð²Ñ‹Ð¹ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ Ð¾Ñ‚ 12 ÑÐ¸Ð¼Ð²Ð¾Ð»Ð¾Ð².'], show:['Parolu gÃ¶stÉ™r','Show password','ÐŸÐ¾ÐºÐ°Ð·Ð°Ñ‚ÑŒ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ'], hide:['Parolu gizlÉ™t','Hide password','Ð¡ÐºÑ€Ñ‹Ñ‚ÑŒ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ'], min:['Minimum 12 simvol.','At least 12 characters.','ÐÐµ Ð¼ÐµÐ½ÐµÐµ 12 ÑÐ¸Ð¼Ð²Ð¾Ð»Ð¾Ð².'], noAccount:['HesabÄ±n yoxdur?','New to InsureFlow?','ÐÐµÑ‚ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚Ð°?'], haveAccount:['ArtÄ±q hesabÄ±n var?','Already have an account?','Ð£Ð¶Ðµ ÐµÑÑ‚ÑŒ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚?'], signupPending:['Qeydiyyat sorÄŸusu qÉ™bul edildi. Yeni hesab Ã¼Ã§Ã¼n email tÉ™sdiqi tÉ™lÉ™b olunursa, gÉ™lÉ™n mÉ™ktubdakÄ± linki aÃ§. ArtÄ±q hesabÄ±n varsa, daxil ol vÉ™ ya parolu bÉ™rpa et.','Your request was accepted. If confirmation is required for a new account, open the email link. If you already have an account, sign in or reset your password.','Ð—Ð°Ð¿Ñ€Ð¾Ñ Ð¿Ñ€Ð¸Ð½ÑÑ‚. Ð•ÑÐ»Ð¸ Ð½Ð¾Ð²Ð¾Ð¼Ñƒ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚Ñƒ Ð½ÑƒÐ¶Ð½Ð¾ Ð¿Ð¾Ð´Ñ‚Ð²ÐµÑ€Ð¶Ð´ÐµÐ½Ð¸Ðµ, Ð¾Ñ‚ÐºÑ€Ð¾Ð¹Ñ‚Ðµ ÑÑÑ‹Ð»ÐºÑƒ Ð² Ð¿Ð¸ÑÑŒÐ¼Ðµ. Ð•ÑÐ»Ð¸ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚ ÑƒÐ¶Ðµ ÐµÑÑ‚ÑŒ, Ð²Ð¾Ð¹Ð´Ð¸Ñ‚Ðµ Ð¸Ð»Ð¸ Ð²Ð¾ÑÑÑ‚Ð°Ð½Ð¾Ð²Ð¸Ñ‚Ðµ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ.'], resetPending:['ÆgÉ™r uyÄŸun hesab varsa, bÉ™rpa mÉ™ktubu gÃ¶ndÉ™rilÉ™cÉ™k. Spam qovluÄŸunu da yoxla.','If an eligible account exists, a recovery email will be sent. Check your spam folder too.','Ð•ÑÐ»Ð¸ Ð¿Ð¾Ð´Ñ…Ð¾Ð´ÑÑ‰Ð¸Ð¹ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚ ÑÑƒÑ‰ÐµÑÑ‚Ð²ÑƒÐµÑ‚, Ð±ÑƒÐ´ÐµÑ‚ Ð¾Ñ‚Ð¿Ñ€Ð°Ð²Ð»ÐµÐ½Ð¾ Ð¿Ð¸ÑÑŒÐ¼Ð¾. ÐŸÑ€Ð¾Ð²ÐµÑ€ÑŒÑ‚Ðµ Ð¿Ð°Ð¿ÐºÑƒ ÑÐ¿Ð°Ð¼Ð°.'], spam:['MÉ™ktub gÉ™lmÉ™yibsÉ™, Spam qovluÄŸunu yoxla.','No email? Check your spam folder.','ÐÐµÑ‚ Ð¿Ð¸ÑÑŒÐ¼Ð°? ÐŸÑ€Ð¾Ð²ÐµÑ€ÑŒÑ‚Ðµ ÑÐ¿Ð°Ð¼.'], resend:['TÉ™sdiq mÉ™ktubunu yenidÉ™n gÃ¶ndÉ™r','Resend confirmation email','ÐžÑ‚Ð¿Ñ€Ð°Ð²Ð¸Ñ‚ÑŒ Ð¿Ð¾Ð´Ñ‚Ð²ÐµÑ€Ð¶Ð´ÐµÐ½Ð¸Ðµ Ð¿Ð¾Ð²Ñ‚Ð¾Ñ€Ð½Ð¾'], resendDone:['SorÄŸu qÉ™bul edildi. Email qutunu yoxla.','Request accepted. Check your inbox.','Ð—Ð°Ð¿Ñ€Ð¾Ñ Ð¿Ñ€Ð¸Ð½ÑÑ‚. ÐŸÑ€Ð¾Ð²ÐµÑ€ÑŒÑ‚Ðµ Ð¿Ð¾Ñ‡Ñ‚Ñƒ.'], editEmail:['Email Ã¼nvanÄ±nÄ± dÉ™yiÅŸ','Change email address','Ð˜Ð·Ð¼ÐµÐ½Ð¸Ñ‚ÑŒ Ð°Ð´Ñ€ÐµÑ Ð¿Ð¾Ñ‡Ñ‚Ñ‹'], invalid:['Email vÉ™ ya parol dÃ¼zgÃ¼n deyil.','Email or password is incorrect.','ÐÐµÐ²ÐµÑ€Ð½Ð°Ñ Ð¿Ð¾Ñ‡Ñ‚Ð° Ð¸Ð»Ð¸ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ.'], unconfirmed:['Email tÉ™sdiqlÉ™nmÉ™yib. TÉ™sdiq linkini aÃ§ vÉ™ ya yeni mÉ™ktub istÉ™.','Email is not confirmed. Open the confirmation link or request another email.','ÐŸÐ¾Ñ‡Ñ‚Ð° Ð½Ðµ Ð¿Ð¾Ð´Ñ‚Ð²ÐµÑ€Ð¶Ð´ÐµÐ½Ð°. ÐžÑ‚ÐºÑ€Ð¾Ð¹Ñ‚Ðµ ÑÑÑ‹Ð»ÐºÑƒ Ð¸Ð»Ð¸ Ð·Ð°Ð¿Ñ€Ð¾ÑÐ¸Ñ‚Ðµ Ð½Ð¾Ð²Ð¾Ðµ Ð¿Ð¸ÑÑŒÐ¼Ð¾.'], limit:['Ã‡ox sayda sorÄŸu gÃ¶ndÉ™rilib. Bir qÉ™dÉ™r sonra yenidÉ™n cÉ™hd et.','Too many requests. Try again shortly.','Ð¡Ð»Ð¸ÑˆÐºÐ¾Ð¼ Ð¼Ð½Ð¾Ð³Ð¾ Ð·Ð°Ð¿Ñ€Ð¾ÑÐ¾Ð². ÐŸÐ¾Ð¿Ñ€Ð¾Ð±ÑƒÐ¹Ñ‚Ðµ Ð¿Ð¾Ð·Ð¶Ðµ.'], mailError:['Email gÃ¶ndÉ™rilmÉ™si alÄ±nmadÄ±. Bir qÉ™dÉ™r sonra yenidÉ™n cÉ™hd et.','Email delivery failed. Try again later.','ÐÐµ ÑƒÐ´Ð°Ð»Ð¾ÑÑŒ Ð¾Ñ‚Ð¿Ñ€Ð°Ð²Ð¸Ñ‚ÑŒ Ð¿Ð¸ÑÑŒÐ¼Ð¾. ÐŸÐ¾Ð¿Ñ€Ð¾Ð±ÑƒÐ¹Ñ‚Ðµ Ð¿Ð¾Ð·Ð¶Ðµ.'], weak:['Parol tÉ™lÉ™blÉ™rÉ™ uyÄŸun deyil. Daha gÃ¼clÃ¼ parol seÃ§.','Password does not meet the requirements. Choose a stronger password.','ÐŸÐ°Ñ€Ð¾Ð»ÑŒ Ð½Ðµ ÑÐ¾Ð¾Ñ‚Ð²ÐµÑ‚ÑÑ‚Ð²ÑƒÐµÑ‚ Ñ‚Ñ€ÐµÐ±Ð¾Ð²Ð°Ð½Ð¸ÑÐ¼. Ð’Ñ‹Ð±ÐµÑ€Ð¸Ñ‚Ðµ Ð±Ð¾Ð»ÐµÐµ Ð½Ð°Ð´Ñ‘Ð¶Ð½Ñ‹Ð¹.'], existing:['Daxil ol vÉ™ ya parol bÉ™rpasÄ±nÄ± yoxla.','Try signing in or resetting your password.','ÐŸÐ¾Ð¿Ñ€Ð¾Ð±ÑƒÐ¹Ñ‚Ðµ Ð²Ð¾Ð¹Ñ‚Ð¸ Ð¸Ð»Ð¸ Ð²Ð¾ÑÑÑ‚Ð°Ð½Ð¾Ð²Ð¸Ñ‚ÑŒ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ.'], loginDone:['HesabÄ±na daxil oldun.','Signed in successfully.','Ð’Ñ…Ð¾Ð´ Ð²Ñ‹Ð¿Ð¾Ð»Ð½ÐµÐ½.'], resetDone:['Parol yenilÉ™ndi.','Password updated.','ÐŸÐ°Ñ€Ð¾Ð»ÑŒ Ð¾Ð±Ð½Ð¾Ð²Ð»Ñ‘Ð½.'], badLink:['Email linki etibarsÄ±zdÄ±r vÉ™ ya mÃ¼ddÉ™ti bitib. Yeni link istÉ™.','Email link is invalid or expired. Request a new link.','Ð¡ÑÑ‹Ð»ÐºÐ° Ð½ÐµÐ´ÐµÐ¹ÑÑ‚Ð²Ð¸Ñ‚ÐµÐ»ÑŒÐ½Ð° Ð¸Ð»Ð¸ Ð¸ÑÑ‚ÐµÐºÐ»Ð°. Ð—Ð°Ð¿Ñ€Ð¾ÑÐ¸Ñ‚Ðµ Ð½Ð¾Ð²ÑƒÑŽ.']
} as const
type Word = keyof typeof words
function useWords(){const {language}=useLocale();return (key:Word)=>words[key][language==='az'?0:language==='en'?1:2]}
function errorKey(error:unknown):Word { const e=error as {code?:string;status?:number;message?:string}|null;const code=e?.code??'';if(e?.status===429||code.includes('rate_limit'))return 'limit';if(code==='invalid_credentials')return 'invalid';if(code==='email_not_confirmed')return 'unconfirmed';if(code==='weak_password')return 'weak';if(code==='user_already_exists'||code==='email_exists')return 'existing';if(code.includes('email')&&(/send|smtp|delivery|not_authorized/.test(code)||/send|smtp/i.test(e?.message??'')))return 'mailError';return 'failure' }
function Brand(){return <div className="if-auth-brand"><img src="/images/insureflow.svg" alt="" width="56" height="56"/><span>InsureFlow</span></div>}
function AccountLayout({children}:{children:ReactNode}){const t=useWords();return <div className="if-account-screen"><aside className="if-auth-hero"><Brand/><div className="if-auth-hero-content"><span className="if-auth-kicker"><ShieldCheck size={17}/>{t('badge')}</span><h2>{t('hero')}</h2><p>{t('heroText')}</p><div className="if-auth-features"><span><LockKeyhole size={19}/>{t('private')}</span><span><CheckCircle2 size={19}/>{t('cloud')}</span></div></div><small>InsureFlow Â· Demo</small></aside><section className="if-auth-main"><header><Brand/><div><LanguageSwitcher/><ThemeSwitch/></div></header><main className="if-account-card">{children}</main><footer>{t('note')} <span> Â· </span><a href="/privacy.html" target="_blank" rel="noopener noreferrer" style={{textDecoration:'underline'}}>Privacy Policy</a><span> Â· </span><a href="/terms.html" target="_blank" rel="noopener noreferrer" style={{textDecoration:'underline'}}>Terms of Service</a></footer></section></div>}
function AccountForm({client,mode,setMode,onReset,initialError}:{client:SupabaseClient;mode:Mode;setMode:(m:Mode)=>void;onReset:()=>void;initialError?:Word}) {
  const t=useWords();const [email,setEmail]=useState(''),[name,setName]=useState(''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState<Word|null>(initialError??null),[notice,setNotice]=useState<Word|null>(null),[pending,setPending]=useState<'register'|'forgot'|null>(null),[visible,setVisible]=useState(false),[confirmVisible,setConfirmVisible]=useState(false),[cooldown,setCooldown]=useState(0);const lock=useRef(false)
  useEffect(()=>{if(cooldown<=0)return;const timer=window.setTimeout(()=>setCooldown(c=>c-1),1000);return ()=>window.clearTimeout(timer)},[cooldown])
  function change(m:Mode){if(lock.current)return;setError(null);setNotice(null);setPending(null);setPassword('');setConfirm('');setVisible(false);setConfirmVisible(false);setMode(m)}
  async function run(action:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError(null);setNotice(null);try{await action()}catch(e){setError(errorKey(e))}finally{lock.current=false;setBusy(false)}}
  const redirectTo=window.location.origin+'/'
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if((mode==='register'||mode==='reset')&&password!==confirm){setError('mismatch');return}await run(async()=>{
    const address=email.trim();
    if(mode==='login'){const {error}=await client.auth.signInWithPassword({email:address,password});if(error)throw error;toast.success(t('loginDone'))}
    else if(mode==='register'){const {data,error}=await client.auth.signUp({email:address,password,options:{emailRedirectTo:redirectTo,data:{full_name:name.trim()}}});if(error)throw error;if(!data.session){setPending('register');setCooldown(60)}}
    else if(mode==='forgot'){const {error}=await client.auth.resetPasswordForEmail(address,{redirectTo});if(error)throw error;setPending('forgot');setCooldown(60)}
    else {const {error}=await client.auth.updateUser({password});if(error)throw error;toast.success(t('resetDone'));onReset()}
    setPassword('');setConfirm('');setVisible(false);setConfirmVisible(false)
  })}
  async function googleSignIn(){if(lock.current)return;lock.current=true;setBusy(true);setError(null);setNotice(null);try{const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo,scopes:'openid email profile',queryParams:{prompt:'select_account'}}});if(error)throw error}catch{setError('oauthError')}finally{lock.current=false;setBusy(false)}}
  const googleButton=<div className="if-auth-oauth"><Button variant="outline" type="button" className="if-auth-google" disabled={busy} onClick={()=>void googleSignIn()}><svg className="size-5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.2 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.03 46.98 31.89 46.98 24.55z"/>
  <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.77 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.94 23.94 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78z"/>
  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
</svg>{t('google')}</Button><p>{t('googleHint')}</p></div>;
  async function resend(){if(cooldown>0)return;await run(async()=>{const {error}=await client.auth.resend({type:'signup',email:email.trim(),options:{emailRedirectTo:redirectTo}});if(error)throw error;setCooldown(60);setNotice('resendDone')})}
  const title:Word=mode==='login'?'welcome':mode==='register'?'start':mode==='forgot'?'forgotTitle':'resetTitle';const description:Word=mode==='login'?'loginText':mode==='register'?'registerText':mode==='forgot'?'forgotText':'resetText';
  const feedback=<>{error&&<div className="if-auth-feedback is-error" role="alert"><AlertCircle size={19}/><span>{t(error)}</span></div>}{notice&&<div className="if-auth-feedback is-success" role="status"><CheckCircle2 size={19}/><span>{t(notice)}</span></div>}</>;
  return <AccountLayout>{pending?<div className="if-auth-form-content" key="pending"><div className="if-auth-symbol"><Mail size={29}/></div><h1>{t('sent')}</h1><p role="status">{t(pending==='register'?'signupPending':'resetPending')}</p><p className="if-auth-email">{email.trim()}</p><p>{t('spam')}</p>{feedback}{pending==='register'&&googleButton}<Button type="button" className="if-auth-primary" disabled={busy} onClick={()=>change('login')}>{t('login')}<ArrowRight size={18}/></Button>{pending==='register'&&<Button type="button" variant="outline" disabled={busy||cooldown>0} onClick={()=>void resend()}>{busy?<LoaderCircle className="if-auth-spin" size={18}/>:<Mail size={18}/>} {t('resend')}{cooldown>0?` (${cooldown}s)`:''}</Button>}<button className="if-auth-link" type="button" disabled={busy} onClick={()=>change(pending)}>{t('editEmail')}</button></div>:<div className="if-auth-form-content" key={mode}><div className="if-auth-symbol">{mode==='register'?<UserRound size={26}/>:<LockKeyhole size={26}/>}</div><div><h1>{t(title)}</h1><p>{t(description)}</p></div>{(mode==='login'||mode==='register')&&<>{googleButton}<div className="if-auth-divider"><span>{t('orEmail')}</span></div></>}<form onSubmit={submit} aria-busy={busy}>
    {mode==='register'&&<label>{t('name')}<span className="if-auth-input"><UserRound size={19}/><input autoComplete="name" required maxLength={80} value={name} onChange={e=>setName(e.target.value)} disabled={busy}/></span></label>}
    {mode!=='reset'&&<label>{t('email')}<span className="if-auth-input"><Mail size={19}/><input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/></span></label>}
    {mode!=='forgot'&&<label>{t('password')}<span className="if-auth-input"><LockKeyhole size={19}/><input type={visible?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} required minLength={mode==='login'?1:12} maxLength={72} value={password} onChange={e=>setPassword(e.target.value)} disabled={busy}/><button type="button" aria-label={t(visible?'hide':'show')} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></span>{mode!=='login'&&<small>{t('min')}</small>}</label>}
    {(mode==='register'||mode==='reset')&&<label>{t('confirm')}<span className="if-auth-input"><LockKeyhole size={19}/><input type={confirmVisible?'text':'password'} autoComplete="new-password" required minLength={12} maxLength={72} value={confirm} onChange={e=>setConfirm(e.target.value)} disabled={busy}/><button type="button" aria-label={t(confirmVisible?'hide':'show')} aria-pressed={confirmVisible} onClick={()=>setConfirmVisible(v=>!v)}>{confirmVisible?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label>}
    {mode==='login'&&<button className="if-auth-link if-auth-forgot" type="button" disabled={busy} onClick={()=>change('forgot')}>{t('forgot')}</button>}
    {feedback}{error==='unconfirmed'&&<Button type="button" variant="outline" disabled={busy||cooldown>0} onClick={()=>void resend()}>{t('resend')}{cooldown>0?` (${cooldown}s)`:''}</Button>}
    <Button className="if-auth-primary" type="submit" disabled={busy}>{busy?<LoaderCircle size={19} className="if-auth-spin"/>:null}{busy?t('waiting'):t(mode==='forgot'?'send':mode==='reset'?'save':mode)}{!busy&&<ArrowRight size={19}/>}</Button>
  </form>{mode!=='reset'&&<div className="if-account-links"><span>{mode==='login'?t('noAccount'):t('haveAccount')}</span><button type="button" className="if-auth-link" disabled={busy} onClick={()=>change(mode==='login'?'register':'login')}>{t(mode==='login'?'register':'login')}</button></div>}</div>}</AccountLayout>
}
export function AccountGate({children}:{children:ReactNode}) {
  const t=useWords();const qc=useQueryClient();const [initialError]=useState<Word|undefined>(()=>{const p=new URLSearchParams(window.location.hash.slice(1));return p.has('error')||new URLSearchParams(window.location.search).has('error')?'badLink':undefined});const [client,setClient]=useState<SupabaseClient|null>(null),[session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0),[mode,setMode]=useState<Mode>(()=>new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery'?'reset':'login');
  useEffect(()=>{let active=true;let unsubscribe:(()=>void)|undefined;let previous:string|null|undefined;
    void getAccountClient().then(c=>{if(!active)return;setClient(c);if(!c){setReady(true);return}
      const {data}=c.auth.onAuthStateChange((event,next)=>{if(!active)return;const id=next?.user.id??null;if(previous!==id){qc.clear();previous=id}if(event==='PASSWORD_RECOVERY')setMode('reset');if(event==='SIGNED_OUT')setMode('login');setSession(next);setReady(true)});unsubscribe=()=>data.subscription.unsubscribe();
    }).catch(()=>{if(active)setFailed(true)});return()=>{active=false;unsubscribe?.()}
  },[qc,attempt]);
  if(failed)return <AccountLayout><div className="if-auth-feedback is-error" role="alert"><AlertCircle size={19}/>{t('failure')}</div><Button onClick={()=>{setFailed(false);setAttempt(x=>x+1)}}>{t('retry')}</Button></AccountLayout>
  if(!ready)return <AccountLayout><div className="if-auth-loading" role="status"><LoaderCircle className="if-auth-spin" size={30}/>{t('waiting')}</div></AccountLayout>
  if(client&&(!session||mode==='reset'))return <AccountForm client={client} mode={mode} setMode={setMode} initialError={initialError} onReset={()=>setMode('login')}/>
  return <AccountContext.Provider value={{client,session}}>{children}</AccountContext.Provider>
}
// InsureFlow account-card v1
export function AccountMenu() {
  const { client, session } = useContext(AccountContext)
  const t = useWords()
  const { language } = useLocale()
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  if (!client || !session) return null
  const user = session.user
  const email = user.email ?? ''
  const meta = user.user_metadata ?? {}
  const name = [meta.full_name, meta.name].find((value): value is string => typeof value === 'string' && value.trim().length > 0)?.trim() || email.split('@')[0] || t('profile')
  const initials = name.split(/\s+/u).filter(Boolean).slice(0, 2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase() || 'U'
  const isGoogle = user.app_metadata?.provider === 'google'
  const labels = language === 'az'
    ? { menu: 'Hesab menyusu', details: 'Hesab mÉ™lumatlarÄ±', google: 'Google hesabÄ±', email: 'Email hesabÄ±', signedIn: 'ÅžÉ™xsi iÅŸ mÉ™kanÄ±' }
    : language === 'en'
      ? { menu: 'Account menu', details: 'Account details', google: 'Google account', email: 'Email account', signedIn: 'Personal workspace' }
      : { menu: 'ÐœÐµÐ½ÑŽ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚Ð°', details: 'Ð”Ð°Ð½Ð½Ñ‹Ðµ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚Ð°', google: 'ÐÐºÐºÐ°ÑƒÐ½Ñ‚ Google', email: 'ÐÐºÐºÐ°ÑƒÐ½Ñ‚ Ñ Ð¿Ð¾Ñ‡Ñ‚Ð¾Ð¹', signedIn: 'Ð›Ð¸Ñ‡Ð½Ð¾Ðµ Ð¿Ñ€Ð¾ÑÑ‚Ñ€Ð°Ð½ÑÑ‚Ð²Ð¾' }
  const provider = isGoogle ? labels.google : labels.email
  async function signOut() {
    if (lock.current || !client) return
    lock.current = true
    setBusy(true)
    try {
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) throw error
    } catch {
      toast.error(t('failure'))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className="if-profile-trigger" aria-label={`${labels.menu}: ${name}`} disabled={busy} title={email || name}>
          <span className="if-profile-avatar" aria-hidden="true">{initials}</span>
          <span className="if-profile-trigger-meta"><strong>{name}</strong><span>{email || labels.signedIn}</span></span>
          <span className="if-profile-provider if-profile-provider-compact">{isGoogle ? <><span className="if-profile-google" aria-hidden="true">G</span>Google</> : <><Mail size={13} aria-hidden="true"/>Email</>}</span>
          {busy ? <LoaderCircle size={15} className="if-auth-spin" aria-hidden="true"/> : <ChevronDown size={15} className="if-profile-chevron" aria-hidden="true"/>}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="if-profile-dropdown" align="end" sideOffset={10} collisionPadding={12}>
          <DropdownMenu.Label className="if-profile-heading">{labels.details}</DropdownMenu.Label>
          <div className="if-profile-identity">
            <span className="if-profile-avatar if-profile-avatar-large" aria-hidden="true">{initials}</span>
            <div className="if-profile-identity-meta"><strong>{name}</strong><span>{email}</span><span className="if-profile-provider">{isGoogle ? <span className="if-profile-google" aria-hidden="true">G</span> : <Mail size={13} aria-hidden="true"/>}{provider}</span></div>
          </div>
          <div className="if-profile-workspace"><ShieldCheck size={16} aria-hidden="true"/>{labels.signedIn}</div>
          <DropdownMenu.Separator className="if-profile-separator"/>
          <DropdownMenu.Item className="if-profile-logout" disabled={busy} onSelect={() => void signOut()}><LogOut size={17} aria-hidden="true"/><span>{t('logout')}</span></DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
