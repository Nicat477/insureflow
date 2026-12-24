import { WorkspaceError } from './WorkspaceError'
export function GeneralError({className,minimal=false}:React.HTMLAttributes<HTMLDivElement>&{minimal?:boolean}){return <WorkspaceError code={500} minimal={minimal} className={className}/>}
