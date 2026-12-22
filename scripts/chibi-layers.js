// Drawing coordinates match the seated model sheet. Hands animate separately from the body.
const colors=['#a23450','#8469b6','#cb3942','#e3678a','#515080','#da642c','#9671ce','#814ed0','#3866b8']
function props(i,part,frame=0){
  const c=colors[i], ink='#3a294a'
  const path=(d,fill='none',stroke=ink,width=2.6)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
  const at=(x,y,s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>'
  const dot=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'
  const star=(x,y)=>at(x,y,path('M0 -9Q2 -2 8 0Q1 2 0 9Q-2 2 -8 0Q-2 -2 0 -9Z','#ffdf78','#965033',1.6))
  const paw=(x,y)=>at(x,y,path('M-10 4Q-14 -9 -3 -10Q9 -12 11 -2Q13 7 6 8Q4 10 1 8Q-7 11 -10 4Z','#ffe6d9')+path('M1 8L1 4M6 8L6 4','none','#da918a',1.4))
  const lids=happy=>mirror(path('M84 132Q103 106 119 129L121 143Q102 158 87 144Z','#ffe9df','none')+
    path(happy?'M92 141Q103 126 114 139':'M92 135Q103 146 114 136M93 136L89 135','none','#452a3b',3.4))
  const mouth=d=>path('M115 146Q128 144 141 146V158Q128 162 115 158Z','#ffe9df','none')+path(d,'none','#892d37',2.5)
  const sweat=at(183,142,path('M0 -10C-22 16 19 14 0 -10Z','#99dcff','#395584',2)+dot(-2,1,2,'white'))
  const device=path('M88 224L82 192Q81 185 89 185H166Q175 185 174 192L168 224Z',c)+
    path('M86 192Q86 189 92 189H165','none','#ffffff99',2)+
    path('M78 224H178Q181 236 164 236H92Q75 236 78 224Z','#dfd9f2')+
    path('M121 202L116 207L121 212M135 202L140 207L135 212M131 201L126 213','none','white',2.6)
  // The seated body already has two hands. Keep them for gestures without
  // props. For two-handed holds, the prop must cover both resting hands.
  const typing=(dy,fast=false)=>at(fast?81:84,dy,
    path('M-9 207Q-9 196 5 191L15 202L4 214Z',
      ['#393044','#f1eafb','#413334','#ffe4e6','#393148','#fff0db','#e8ddff','#53429b','#35569c'][i])+
    paw(0,211)+(fast?path('M-7 188L-10 181M0 186L0 177','none','#ffcf72',3):''))
  const both=(a,b,fast)=>typing(a,fast)+'<g transform="translate(256 0) scale(-1 1)">'+typing(b,fast)+'</g>'
  if(part==='blink')return lids(false)
  if(part==='pat')return lids(true)+mirror(path('M86 148l-2 4M93 148l-2 4M100 148l-2 4','none','#f78491',1.8))
  if(part==='nap')return lids(false)+mouth('M125 154Q128 156 131 154')+
    path('M77 234Q63 228 72 198Q66 175 83 179Q128 188 173 179Q190 175 184 198Q193 228 179 234Q128 242 77 234Z',c)+
    path('M77 197Q128 210 179 197M77 222Q126 234 179 222','none','#ffffff70',3)+
    star(128,213)+paw(91,189)+paw(165,189)
  if(part==='keys')return both([0,2,0,-3][frame],[0,-3,0,2][frame])+device+
    dot(155,228,2,frame%2?'#49b7a9':'white')
  if(part==='rush'){
    // The fastest beats alternate hands. The lid and the seated body stay fixed.
    const left=[-9,-4,1,2,0,-5][frame], right=[2,0,-5,-9,-4,1][frame]
    return mouth('M120 155Q124 150 128 154Q132 150 136 155')+
      at(185,135,path('M0 -15C-26 18 24 17 0 -15Z','#72dbff','#315085',2.4)+dot(-3,1,2.8,'white'))+
      both(left,right,true)+
      path('M88 224L82 192Q81 185 89 185H166Q175 185 174 192L168 224Z','#702f50')+
      path('M85 194L85 191Q85 188 91 188H166Q171 188 171 194','none','#ff8c61',3)+
      path('M78 224H178Q181 236 164 236H92Q75 236 78 224Z','#ffd7ad')+
      path('M126 191L114 207H125L122 220L142 200H131L136 191Z','#ffdf60','#fff4b7',1.5)+
      [0,1,2].map(k=>dot(144+k*8,229,2.7,k<=frame%3?'#ed512b':'#a25142')).join('')
  }
  if(part==='book'){
    const x=[171,169,152,128,103,84][frame]
    return path('M128 193Q109 182 77 187L80 233Q105 235 128 239Q152 235 176 233L179 187Q147 182 128 193Z',c)+
      path('M128 193Q110 180 82 182L84 219Q109 218 128 230Q150 218 172 219L174 182Q145 180 128 193Z','#fff1cc')+
      mirror([194,202,210].map(y=>path('M91 '+y+'q15 -1 28 5','none','#b98a61',1.8)).join(''))+
      path('M128 193Q'+x+' 170 '+x+' 182L'+x+' 218Q'+x+' 212 128 230Z','#fff8e8','#996e58',1.7)+
      paw(78,209)+paw(178,209)
  }
  if(part==='think')return mouth('M124 154Q128 152 132 154')+
    [0,1,2].map(k=>{
      const r=frame===k?5.6:3.4
      return at(211+k*15,38-6*k,dot(0,0,r+2,'white')+dot(0,0,r,c))
    }).join('')
  if(part==='pack')return path('M83 193H173V235H83Z','#edb979')+
    path('M83 193L74 180H107L122 193M173 193L182 180H149L134 193','#ffda99')+
    path('M119 194H136V235H119Z',c)+paw(85,196)+paw(171,196)
  if(part==='wait')return at(24,-24,path('M194 54C193 36 221 39 213 56C209 61 203 59 203 68','none',c,6)+dot(203,78,3.5,c))
  if(part==='full')return path('M96 194Q96 230 108 235Q128 239 148 235Q160 230 160 194Z',c)+
    path('M96 194C96 185 160 185 160 194S96 203 96 194Z','#733a30','#fff1dc',2)+
    path('M123 215Q118 208 128 211Q138 208 133 215L128 220Z','#fff1dc','none')+
    paw(101,214)+paw(155,214)+path('M120 183q-6 -5 0 -12M135 182q-5 -5 0 -9','none','#ad9393',2.5)
  if(part==='done')return lids(true)+mouth('M122 152Q128 162 134 152Z')+
    at(128,209,path('M0 -30L11 -14 32 -9 23 7 24 22Q23 30 15 27L0 24 -15 27Q-23 30 -24 22L-23 7 -32 -9 -11 -14Z','#ffcd52','#884830',3)+
      path('M-8 1L-2 7L10 -6','none','white',4))+paw(101,215)+paw(155,215)
  if(part==='worried')return sweat+mouth('M122 156Q128 150 134 156')
  if(part==='hot')return sweat+lids(false)+mouth('M122 156Q128 150 134 156')
  if(part==='oops')return lids(false)+mouth('M122 156Q128 150 134 156')+mirror(path('M95 142Q87 158 98 156Q104 154 95 142','#a8e6ff','#5673a4',1.6))
  if(part==='lift'||part==='up'||part==='down')return mouth('M124 154a4 5 0 1 0 8 0a4 5 0 1 0 -8 0')+
    (part==='lift'?mirror(path('M46 138L36 132M43 147H31','none',c,3)):
    mirror(at(0,part==='up'?196:48,path('M34 0V24M44 8V17','none',c,3))))
  if(part==='land')return lids(false)+mirror(path('M47 231l-10 -6M48 237l-12 1','none',c,3))
  throw Error(part)
}
