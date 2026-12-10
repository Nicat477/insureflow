import {
  LayoutDashboard,
  MessageCircle,
  Users,
  ShieldCheck,
  FileText,
  Wallet,
  Network,
} from 'lucide-react'
import type { SidebarData } from '../types'
export const sidebarData: SidebarData = {
  user: { name: 'Demo Operator', email: 'Local workspace', avatar: '' },
  teams: [
    { name: 'InsureFlow', logo: ShieldCheck, plan: 'Insurance Management' },
  ],
  navGroups: [
    {
      title: 'Workspace',
      items: [
        { title: 'Dashboard', url: '/', icon: LayoutDashboard },
        { title: 'Customers', url: '/customers', icon: Users },
        { title: 'Insurance', url: '/policies', icon: ShieldCheck },
        { title: 'Claims', url: '/claims', icon: FileText },
        { title: 'Payments', url: '/payments', icon: Wallet },
        { title: 'Integrations', url: '/integrations', icon: Network },
        { title: 'AI Copilot', url: '/copilot', icon: MessageCircle },
      ],
    },
  ],
}

// if-fc-hide-nav: the AI assistant now lives in the floating launcher.
sidebarData.navGroups = sidebarData.navGroups.map(group=>({...group,items:group.items.flatMap<(typeof group.items)[number]>(item=>{
  if(/copilot|ai assistant/i.test(item.title)||item.url==='/copilot')return [];
  if(item.items){const items=item.items.filter(child=>child.url!=='/copilot'&&!/copilot|ai assistant/i.test(child.title));return items.length?[{...item,items}]:[];}
  return [item];
})})).filter(group=>group.items.length>0)
