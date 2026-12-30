import {convert} from './convert.mjs'
const input=document.querySelector('textarea')
const status=document.querySelector('[role=status]')
const example='## 线性模型\n\n预测值为 $y=Wx+b$。\n\n| 参数 | 含义 |\n|---|---|\n| $W$ | 权重 |\n\n```\nimport torch\nprint("$x$")\n```\n\n```js\nconsole.log(42)\n```'
input.oninput=()=>status.textContent=''
document.querySelector('#sample').onclick=()=>{
  if(!input.value||confirm('用示例替换当前内容？')){input.value=example;input.oninput()}
}
document.querySelector('#clear').onclick=()=>{input.value='';input.oninput();input.focus()}
document.querySelector('#copy').onclick=()=>{
  if(!input.value.trim()){status.textContent='请先粘贴 Markdown 原文。';return}
  try{
    const data=convert(input.value)
    let copied=false
    function write(e){
      e.preventDefault()
      e.clipboardData.setData('text/plain',input.value)
      e.clipboardData.setData('text/html',data.html)
      copied=true
    }
    document.addEventListener('copy',write)
    try{document.execCommand('copy')}finally{document.removeEventListener('copy',write)}
    if(!copied) throw Error()
    status.textContent='已复制 · '+data.formulas+' 个公式 · '+data.modes.length+' 个代码块　'+data.modes.join(' / ')
  }catch{status.textContent='转换或复制失败，请使用新版 Chrome 或 Edge 重试。'}
}
