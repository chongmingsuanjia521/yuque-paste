import {convert} from './convert.mjs'
const data=convert('# Title\n\n$y$ and `$z$`\n\n| A | B |\n|---|---|\n| $x$ | 1 |\n\n~~~\nimport torch\nprint("$x$")\n~~~\n\n~~~js\nprint(1)\n~~~\n\n~~~\nSELECT * FROM users\n~~~')
const nodes=JSON.parse(decodeURIComponent(data.html.split('"')[1])).children
const pass=data.formulas===2 && data.modes.join()==='python,javascript,sql' &&
 nodes[2].attrs.rowCount===2 && nodes[3].attrs.value.code.endsWith('print("$x$")') &&
 convert('\\[x\\]').fragment.children[0].attrs.alignment==='center' &&
 !convert('<script>alert(1)</script>').html.includes('<script>')
document.body.textContent=pass?'PASS':JSON.stringify(data)
