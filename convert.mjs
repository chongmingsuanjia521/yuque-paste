import MarkdownIt from 'markdown-it'
import hl from 'highlight.js/lib/common'

const md = new MarkdownIt()
md.inline.ruler.before('escape','formula',(s,silent)=>{
  if (!['$', '\\'].includes(s.src[s.pos])) return false
  const m = /^(?:\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?!\s)((?:\\\$|[^$\n])+?)\$(?!\d))/.exec(s.src.slice(s.pos))
  if (!m) return false
  if (!silent) {
    const t=s.push('formula','',0)
    t.content=m.slice(1).find(Boolean).trim()
    t.display=!!(m[1]||m[2])
  }
  s.pos+=m[0].length
  return true
})

export function mode(code,hint=''){
  const key=hint.trim().split(/\s/)[0].toLowerCase()
  const aliases={py:'python',python3:'python',js:'javascript',ts:'typescript',bash:'shell',sh:'shell',zsh:'shell','c++':'cpp','c#':'csharp',yml:'yaml',plaintext:'text',txt:'text',rb:'ruby',rs:'rust'}
  if(key && key!=='auto') return Object.hasOwn(aliases,key)?aliases[key]:key
  const sample=code.slice(0,12000).trim()
  if (/^[{[]/.test(sample)) { try {JSON.parse(sample);return 'json'} catch {} }
  if (/^#!.*sh\b|^(sudo|pip|git|npm|echo|curl|docker) /m.test(sample)) return 'shell'
  if (/^(?:from [\w.]+ import |import [\w.]+$|def \w+\(|print\()|\btorch\./m.test(sample)) return 'python'
  if (/\bselect\b[\s\S]*\bfrom\b|^select \d+|^insert into /i.test(sample)) return 'sql'
  if (/\bconsole\.log\(/.test(sample) && !/:\s*(string|number)\b/.test(sample)) return 'javascript'
  const result=hl.highlightAuto(sample)
  return result.relevance>=2 ? mode('',result.language==='bash'?'shell':result.language||'text') : 'text'
}

const el=(name,children=[],attrs={})=>({type:'element',name,attrs,children})
const card=(name,value)=>({type:'card',name,attrs:{value}})
const text=(data,attrs={})=>({type:'text',name:'#text',attrs,data})
export function convert(source){
  const template=document.createElement('template')
  const formulas=[]
  const modes=[]
  const tokens=md.parse(source,{})
  for(const t of tokens){
    if(t.type==='inline') for(const child of t.children){
      if(child.type==='formula') formulas.push(child)
    }
  }
  // Only the renderer can create these tags. Markdown input has raw HTML disabled.
  md.renderer.rules.formula=()=>'<yuque-formula></yuque-formula>'
  template.innerHTML=md.renderer.render(tokens,md.options,{})
  const root=template.content
  root.querySelectorAll('yuque-formula').forEach((node,i)=>{
    node.formula=formulas[i]
    node.textContent='$'+node.formula.content+'$'
  })
  function walk(parent,marks={},level=0){
    return [...parent.childNodes].flatMap(n=>{
      const tag=n.localName
      if(!tag) return n.data.trim() || /^(p|li|td|th|h\d|strong|em|a|s)$/.test(parent.localName)?[text(n.data,marks)]:[]
      if(n.formula) return card('math',{code:n.formula.content})
      if(tag==='pre'){
        const code=n.textContent.replace(/\n$/,'')
        const language=mode(code,n.firstElementChild.className.replace(/^language-/,''))
        modes.push(language)
        return card('codeblock',{code,mode:language,hideToolbar:true})
      }
      if(tag==='code') return el('code',[text(n.textContent,marks)])
      if(tag==='br') return text('\n',marks)
      if(tag==='hr') return card('hr',{})
      if(tag==='img') return text(n.alt||n.getAttribute('src'))
      const mark={strong:'bold',em:'italic',s:'strikethrough'}[tag]
      if(mark) return walk(n,{...marks,[mark]:true},level)
      if(tag==='a') return el('link',walk(n,marks),{src:n.getAttribute('href'),external:true})
      if(tag==='table'){
        const rows=[...n.rows], count=rows[0].cells.length
        return el('table',rows.map(r=>el('tr',[...r.cells].map((c,col)=>el('td',[el('p',walk(c))],{col})))),
          {colCount:count,rowCount:rows.length,colWidths:Array(count).fill(750/count)})
      }
      if(tag==='ol'||tag==='ul'){
        const id=Math.random().toString(36).slice(2)
        return [...n.children].flatMap((li,i)=>{
          const children=walk(li,marks,level+1)
          const nested=x=>['uli','oli'].includes(x.name)
          return [el(tag==='ol'?'oli':'uli',children.filter(x=>!nested(x)).flatMap(x=>x.name==='p'?x.children:x),
            {level,start:(tag==='ol'?n.start-1:0)+i,indexType:0,list:id,fid:id}),...children.filter(nested)]
        })
      }
      return el(tag==='blockquote'?'quote':tag,walk(n,marks,level),
        tag==='p'&&n.childNodes.length===1&&n.firstChild.formula?.display?{alignment:'center'}:{})
    })
  }
  const fragment={...el('#fragment',walk(root)),type:'fragment'}
  const html='<ne-clipboard data="'+encodeURIComponent(JSON.stringify(fragment))+'"></ne-clipboard>'+template.innerHTML
  return {html,modes,formulas:formulas.length,fragment}
}
