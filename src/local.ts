declare const __PERSONAL__: boolean
export const personal = typeof __PERSONAL__ !== 'undefined' && __PERSONAL__
export const session = 'sa.local.session'
function active(){
  try { return personal ? sessionStorage.getItem(session) || '' : '' } catch { return '' }
}
export const account = active()
export const prefix = account && account !== 'guest' ? 'sa.save.'+encodeURIComponent(account)+':' : ''
export function leave(){
  try { sessionStorage.removeItem(session) } catch {}
  location.reload()
}
