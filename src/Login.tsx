import {useState} from 'react'
import {session} from './local'
async function verifier(password:string,salt:number[]){
  const key = await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits'])
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new Uint8Array(salt),iterations:600000},key,256)
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
}
export function Login({guest}:{guest:()=>void}){
  const [cn,lang]=useState(navigator.language.startsWith('zh')), [create,mode]=useState(false), [error,msg]=useState(''),[busy,wait]=useState(false)
  const t=(a:string,b:string)=>cn?b:a
  function enter(name:string){
    try{sessionStorage.setItem(session,name);location.reload()}catch{if(name==='guest')guest();else msg(t('Allow browser storage first.','请允许浏览器储存。'))}
  }
  return <main style={{minHeight:'100dvh',display:'grid',placeItems:'center',background:'linear-gradient(#20314766,#18393877),url(./art/town.png) center / cover',padding:16,overflow:'auto',height:'100dvh'}}>
    <form style={{display:'grid',gap:12,width:'min(100%,390px)',background:'#fff9e9',color:'#343449',border:'3px solid #443549',borderRadius:24,padding:24,boxShadow:'0 7px #46394c',margin:'auto'}} onSubmit={async e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget), name=String(data.get('nick')).trim().toLowerCase(), pw=String(data.get('pass'))
      if(!/^[a-z0-9_\u4e00-\u9fff]{2,20}$/.test(name)||name==='guest')return msg(t('Use 2–20 letters, Chinese characters, digits or _. Guest is reserved.','使用 2–20 个英文字母、汉字、数字或下划线，不能用 Guest。'))
      wait(true);msg('')
      try{
        const key='sa.user.'+name, raw=localStorage.getItem(key)
        if(create && raw)return msg(t('Name already taken here.','本机已有此名字。'))
        const salt:number[]=raw?JSON.parse(raw).salt:Array.from(crypto.getRandomValues(new Uint8Array(16)))
        const hash=await verifier(pw,salt)
        if(create){
          if(localStorage.getItem(key))return msg(t('Name taken.','名字已被使用。'))
          localStorage.setItem(key,JSON.stringify({salt,hash}))
        }else if(!raw||JSON.parse(raw).hash!==hash)return msg(t('Check your local name and password.','请检查本机用户名和密码。'))
        enter(name)
      }catch{msg(t('Use HTTPS and allow storage, or continue as guest.','请使用 HTTPS 并允许储存，或以访客进入。'))}finally{wait(false)}
    }}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><strong style={{fontSize:25}}>StudyArcade</strong><button type="button" onClick={()=>lang(!cn)}>{cn?'English':'中文'}</button></div>
      <b>Study. Play. Recharge. Grow.</b>
      <button type="button" className="btn" disabled={busy} onClick={()=>enter('guest')}>{t('Continue as Guest','访客试玩')}</button>
      <strong>{create?t('Create local profile','注册本机档案'):t('Local login','本机登录')}</strong>
      <input name="nick" autoComplete="username" required maxLength={20} placeholder={t('Username','用户名')} aria-label={t('Username','用户名')}/>
      <input name="pass" type="password" autoComplete={create?'new-password':'current-password'} required minLength={8} maxLength={128} placeholder={t('Local password · 8+ characters','本机密码 · 至少 8 位')} aria-label={t('Local password','本机密码')}/>
      {error&&<span role="alert">{error}</span>}
      <button disabled={busy} className="btn" type="submit">{busy?'…':create?t('Create & enter','注册并进入'):t('Log in','登录')}</button>
      <button type="button" disabled={busy} onClick={()=>{mode(!create);msg('')}}>{create?t('Already registered? Log in','已有档案？登录'):t('Sign up on this browser','在此浏览器注册')}</button>
      <small>{t('This browser only. No sync or password reset. Saves are unencrypted. Use a unique password and export backups before clearing site data. Guest keeps your original local save.','仅限此浏览器。没有同步或密码找回。存档未加密，请使用独立密码，清除网站数据前先导出备份。访客沿用原本机存档。')}</small>
    </form></main>
}
