import { bell } from './sound.js'
import { face, print, word } from './art.js'

// These are tracings in the lost-property register. The guests took the originals.
function records(memory) {
  const receipt = memory[1]?.item === '小票'
  const mark = memory[1]?.mark === '星星' ? '星星' : '太阳'
  return [
    {
      id:'photo', name:receipt ? '小票' : '合影', owner:'小宇', year:1998, letter:'窗',
      clue:receipt ? '两块钱的牛奶。收银机吐出的那条窄纸上，有你画的两根吸管和小'+mark+'。'
        : '妈妈的帽沿差点没拍进去。我们凑在镜头前，共喝一盒画着小' + mark + '的牛奶。',
      time:'母子过生日', hint:'那场雨是在 1998 年。', event:'1998 年的雨夜，妈妈和我并排坐着。'
    },
    {
      id:'moon', name:'纸月亮', owner:'阿澈', year:2028, letter:'边',
      clue:'儿科拆旧窗那天，我从玻璃上揭下了它。弯弯的，窗纸背面还有一道胶痕。',
      time:'画师揭下窗纸', hint:'母子过生日的三十年后。', event:'那盒牛奶的故事过去整整三十年，我回到儿科。'
    },
    {
      id:'plan', name:'图纸', owner:'王工', year:2034, letter:'第',
      clue:'铺开能看见当年设计的便利店。拿尺子一量，椅子偏了半格。',
      time:'周三的日记', hint:'比画师重返儿科晚六年。', event:'画师回去六年后，我在星期三的日记里又画了一遍窗边。'
    },
    {
      id:'meal', name:'便当券', owner:'阿晴', year:2035, letter:'三',
      clue:'肚子饿得睡不着的那晚，我拿它换了周伯留下的晚饭。虚线那儿缺了个角。',
      time:'阿晴领晚饭', hint:'王工写下那页日记的次年。', event:'在那篇周三日记的第二年，我吃上了周伯的第二份晚饭。'
    },
    {
      id:'tape', name:'磁带', owner:'顾禾', year:2056, letter:'座',
      clue:'按下播放，爸爸还是二十七岁的嗓音。他录下的半首歌，一翻面，就空了。',
      time:'女儿听见父亲', hint:'从 2014 年录音到听见，隔了四十二年。', event:'父亲 2014 年留下的歌，四十二年后才传到我的耳朵里。'
    }
  ]
}

const styles = `
#n6 {color:#f9edcf;font-size:clamp(13px,1.8vw,16px);line-height:1.55;text-align:left}
#n6 .n6-sheet {position:relative;color:#403425;background:linear-gradient(110deg,#fff1d1,#f3d5a0);padding:14px 18px;box-shadow:0 4px 14px #0003}
#n6 .n6-sheet strong {font:600 1.16em var(--serif);letter-spacing:.1em}
#n6 .n6-text {margin:.5em 0 0;border-top:1px dashed #ad8964;padding-top:.45em;font-family:var(--serif);font-size:1.08em}
#n6 .n6-sheet span{position:absolute;right:15px;top:12px;color:#9a4331;font-family:Consolas,monospace}
#n6 .n6-list{margin:15px 0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}
#n6 .n6-card{display:flex;flex-direction:column;align-items:center;justify-content:space-between;border:1px solid #ffe1a458;border-radius:3px;overflow:hidden;color:inherit;background:#203346;min-width:0;padding:8px 3px;gap:4px;font-size:inherit;line-height:1.35;letter-spacing:0}
#n6 .n6-card:hover:not(:disabled){background:#36505a;border-color:#ffe1a4}
#n6 .n6-card:disabled{background:#113a3d;color:#a6dec6;cursor:default}
#n6 .n6-card canvas {position:static;display:block;width:100%;height:auto;max-width:110px;pointer-events:none}
#n6 .n6-card b{font:normal 1em var(--serif)}
#n6 .n6-card small{font-size:.85em;color:#f2ce91}
#n6 .n6-card em{font-size:.8em;line-height:1.44;color:#efe0bd;font-style:normal}
#n6 .n6-order {display:flex;gap:1.2em;justify-content:center;padding:11px 0;background:#081c2ba8}
#n6 .n6-order b {text-align:center;color:#ffdc96;border-bottom:1px solid #ffdc9677;width:1.5em;font:1.48em var(--serif);min-height:1.3em}
#n6 .n6-feedback{min-height:2.9em;margin:.55em 0;color:#f8d595;line-height:1.5}
#n6 .n6-next{display:block;margin:.5em 0 0 auto;color:#2c2420;background:#ffdc96;border-radius:4px;padding:.7em 1.4em}
#n6 .n6-next[hidden]{display:none}
@media(max-width:580px){
  #n6 .n6-list{grid-template-columns:repeat(3,minmax(0,1fr));margin:10px 0;gap:6px}
  #n6 .n6-card canvas{width:68px}
  #n6 .n6-card{padding:6px 2px}
  #n6 .n6-sheet{padding:10px 12px}
}
`

function illustration(record){
  const canvas=document.createElement('canvas')
  canvas.width=240
  canvas.height=160
  canvas.setAttribute('aria-hidden','true')
  const c=canvas.getContext('2d')
  const rect=(color,x,y,w,h)=>{
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  const circle=(color,x,y,r)=>{
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
  c.translate(120,80)
  c.rotate(-.084)
  const paper='#fbe7bc', ink='#343333', rust='#b2452d'
  if(record.id==='moon'){
    circle('#ffcd6a',-4,0,63)
    c.globalCompositeOperation='destination-out'
    circle('#000',23,-20,57)
    c.globalCompositeOperation='source-over'
    word(c,'★',25,-10,53,paper)
  }else if(record.id==='tape'){
    rect(ink,-95,-59,190,118)
    rect(paper,-87,-51,174,77)
    rect('#d26b48',-87,-18,174,29)
    word(c,'SIDE   A',0,-35,18,ink,'Arial')
    rect(ink,-52,-14,104,23)
    for(const x of [-50,50]){
      circle(ink,x,-3,22)
      circle(paper,x,-3,13)
      circle(ink,x,-3,8)
      circle('#baa792',x,43,5)
    }
  }else if(record.id==='plan'){
    rect('#78b8c8',-82,-61,164,122)
    for(let i=-7;i<8;i++)rect('#ccded4',i*10,-53,1,106)
    for(let i=-5;i<6;i++)rect('#ccded4',-70,i*10,140,1)
    c.lineWidth=4
    c.strokeStyle='#233f59'
    c.strokeRect(-59,-43,118,87)
    c.strokeRect(-59,-43,57,39)
    c.strokeRect(22,-43,37,66)
    for(let i=0;i<3;i++)circle('#234364',-45+22*i,26,6)
  }else if(record.id==='meal'){
    rect(paper,-94,-44,188,88)
    rect(rust,-94,-44,44,88)
    for(let i=-4;i<=4;i++)rect(ink,54,i*10,3,5)
    word(c,'便 当',0,-8,30,ink)
    word(c,'寄 存',0,20,17,rust)
    circle('#203346',93,0,12)
  }else if(record.name==='小票'){
    rect(paper,-49,-71,98,142)
    word(c,'¥ 2.00',0,-28,26,ink,'Arial')
    rect(rust,-34,0,69,2)
    word(c,'╱╲',0,34,27,'#307a99')
  }else{
    rect(paper,-79,-67,158,134)
    rect('#408686',-70,-58,140,93)
    circle('#522f23',29,-20,29)
    circle('#f1bc88',29,-13,20)
    rect('#fff8da',10,-53,38,17)
    circle('#ffb326',-27,-4,28)
    circle('#f7c490',-27,0,19)
    rect('#ffbc35',-60,-16,65,5)
    for(const x of [-27,29]) for(const side of [-1,1]) circle(ink,x+side*7,x>0?-14:0,2.5)
    word(c,'1998.07.16',0,51,16,'#7a4731','Georgia')
  }
  return canvas
}

function register(root,done,entries,timeline){
  const panel=document.createElement('section')
  panel.id='n6'
  panel.innerHTML=`
    <style>${styles}</style>
    <div class="n6-sheet"><strong></strong><span></span><div class="n6-text"></div></div>
    <div class="n6-list"></div>
    <div class="n6-order" hidden></div>
    <div class="n6-feedback" role="status"></div>
    <button class="n6-next" hidden></button>`
  root.append(panel)
  const list=panel.querySelector('.n6-list')
  const order=panel.querySelector('.n6-order')
  const feedback=panel.querySelector('.n6-feedback')
  const next=panel.querySelector('.n6-next')
  const queue=timeline?entries:[entries[1],entries[4],entries[0],entries[2],entries[3]]
  const cards=timeline?[entries[2],entries[0],entries[4],entries[1],entries[3]]:entries
  let index=0
  function prompt(){
    const entry=queue[index]
    panel.querySelector('span').textContent=index+' / '+entries.length
    panel.querySelector('strong').textContent=timeline?'王工的便签':entry?.owner||'认领完毕'
    panel.querySelector('.n6-text').textContent=timeline
      ?'先排发生在最早的那一件。依次翻过这五张纸，你会看见我在店里最喜欢的位置。'
      :entry?.clue||'五件东西各有了名字。把登记簿翻过来，背面还有五段留言。'
  }
  if(timeline){
    order.hidden=false
    for(const entry of entries)order.append(document.createElement('b'))
  }
  function pick(entry,button){
    const expected=queue[index]
    if(entry!==expected){
      feedback.textContent=timeline?'再看看「'+expected.time+'」那一页。'+expected.hint
        :'这件归另一位客人。'+expected.owner+'要找的东西跟「'+expected.name.slice(-2)+'」有关。'
      bell([262],.11,.06)
      return
    }
    button.disabled=true
    if(timeline)order.children[index].textContent=entry.letter
    feedback.textContent=entry.owner+' · '+entry.event
    button.querySelector('small').textContent='✓ '+(timeline?entry.year:entry.owner)
    const notes=[392,440,494,587,659]
    bell([notes[index]],.17,.09)
    index++
    prompt()
    if(index===queue.length){
      next.textContent=timeline?'去窗边找第三座':'翻开背面的留言'
      next.hidden=false
    }
  }
  for(const entry of cards){
    const card=document.createElement('button')
    card.className='n6-card'
    card.dataset[timeline?'year':'item']=timeline?entry.year:entry.id
    const title=document.createElement('b')
    title.textContent=timeline?entry.time:entry.name
    const label=document.createElement('small')
    label.textContent=timeline?entry.owner:'待认领'
    card.append(illustration(entry),title,label)
    if(timeline){
      const clue=document.createElement('em')
      clue.textContent=entry.hint
      card.append(clue)
    }
    card.onclick=()=>pick(entry,card)
    list.append(card)
  }
  prompt()
  if(timeline) feedback.textContent='小宇过生日那年是 1998 年。点错时，王工的笔记会帮你找回顺序。'
  next.onclick=()=>done(true)
}

function ticket(scene){
  const paper=print(768,480,(c,w,h)=>{
    c.fillStyle='#f7e3b9'
    c.fillRect(0,0,w,h)
    c.strokeStyle='#a86747'
    c.lineWidth=4
    c.strokeRect(15,15,w-30,h-30)
    word(c,'朝 夕 便 利 店    ·    寄 存 单',384,78,40,'#70422e')
    c.fillStyle='#ad815a'
    c.fillRect(50,121,668,2)
    word(c,'2059.02.03',384,172,40,'#70422e','Consolas')
    word(c,'保温饭盒     × 1',384,256,52,'#21494c')
    word(c,'领取人　小林',384,343,56,'#21494c')
    word(c,'等他回来',384,412,40,'#a4402e','KaiTi')
  })
  const card=face(scene,paper,1.54,.94,1.27,.416,.26)
  card.rotation.set(-Math.PI/2,0,Math.PI-.07)
  return ()=>{
    card.removeFromParent()
    paper.map.dispose()
    paper.dispose()
  }
}

export async function night6(game){
  const {say,actor,cut,shot,prop,sound,clock,puzzle,memory={},scene}=game
  const entries=records(memory)
  const clerk='小林'
  const visitor='阿澈 · 画师'
  const owner='阿晴 · 餐厅老板'
  const lastShift='2087.07.21'
  clock(lastShift,'03:46','失物招领')
  shot('empty')
  await say('店长留下的值班簿','小林，收椅子之前，记得把压在收银机下面的牛皮纸袋拆开。封口上写的是你的名字。','抽出信封')
  await say(clerk,'这纸都快透了。……五张旧物的拓印，一叠没署名的信。','拆开最薄的信')
  await say('铅笔字','给后来收椅子的店员。你有没有想过，这排椅子为什么都朝着窗外？','听见有人拉开椅子')
  await cut('窗外那盏灯',()=>{
    clock('2028.07.16','22:10','一弯纸月亮')
    actor('visitor','counter')
    prop('moon',true)
    shot('adult')
  })
  sound('door')
  await say(visitor,'刚才跟小宇聊了好一会儿。小时候我在对面病房，他在店里等妈妈。我们中间就隔着这条路。','指指第三把椅子')
  await say(visitor,'我那时在病床上，脸贴着玻璃也看不到他。只看得见一个小黄点，一会儿高，一会儿低。','问他后来怎么认出来的')
  await say(visitor,'我以为是灯。刚刚才知道，他那晚戴着黄色的帽子，一直踮脚找妈妈。','陪他望一眼窗外')
  shot('window')
  await say(visitor,'回去画墙画，我想给那盏小黄灯添两只脚。','问他六床窗边还会画什么')
  await say(visitor,memory[2]?.color
    ? '当年在这儿画的那盏'+memory[2].color+'的灯。旁边摆一把红椅子，让那顶小黄帽子坐下歇一歇。'
    : '一盏灯，一把红椅子。让那顶小黄帽子坐下歇一歇。','把这个主意记进值班簿')
  prop('moon',false)
  actor('visitor',null)
  await cut('没写名字的东西',()=>{
    clock(lastShift,'03:53','认领簿')
    shot('counter')
  })
  await say(clerk,'纸袋里还有一本认领簿。五个人写下了自己东西的模样，贴拓印的地方却都空着。','把拓印一张张摊开')
  await puzzle('失物招领簿','读认领人的留言，选出他说的旧物。',(root,done)=>register(root,done,entries,false))
  await say('纸袋底部的字','把时间接起来。一个人看不清的事，也许得坐在另一个人的位置上看。','翻看背面的留言')
  await cut('街角多了一张饭桌',()=>{
    clock('2062.07.16','18:20','阿晴的餐厅')
    actor('owner','counter','happy')
    shot('adult')
  })
  sound('door')
  await say(owner,'小林，我从餐厅里拆了一把椅子下来。你帮我看看，怎么人坐上去总爱往边上歪？','问她椅子摆在哪儿')
  await say(owner,'窗前。那一排本来摆了盆花。后来总有人拿着便当券进来，问我，一个人能不能坐窗边。','想起周伯的第二份便当')
  await say(owner,'我就搬走了花。墙上挂着阿澈的画，店里放顾川的歌。你猜他们喜欢坐哪把椅子？','第三把？')
  await say(owner,'对。因为往旁边歪一点，就能看见你们店门口。等人来，坐那儿最合适。','听她说起王工')
  await say(owner,'当年我拿到周伯那份晚饭，也挑了你们店里的第三把。王工把它往旁边挪过半格，刚好能避开窗框。','问起那张便当券')
  shot('close')
  await say(owner,memory[3]?.note?'我那天给周伯写的是，“'+memory[3].note+'”我每天晚上都去窗边看一眼。':'我在存根上写了“吃完了”。他要是坐在窗边，看我一粒米都没剩，该多高兴。','她突然笑起来')
  actor('owner','counter','happy')
  await say(owner,'你说，这椅子摆在最偏的地方。我刚学开店的时候，居然还想把它搬到正中间去。','把图纸对准窗框')
  actor('owner',null)
  await cut('铅笔留下的半格',()=>{
    clock(lastShift,'04:01','窗边的图纸')
    shot('window')
  })
  await say('王工的批注','坐下来，再往左挪半格。大人站着就能看见的那扇窗，小孩子坐着可看不见。','翻到印着音符的纸')
  await say(clerk,'这张图我认得。设计人的位置填着“'+(memory[5]?.credit||'王工和小满')+'”。背面怎么还有一行谱？','读读五线谱边上的字')
  await say('小满的字','爸爸和我一起画了前两把。后来店里又添了座位，我在图背面抄过谱。顾川老师说，这地方他认得。','找出顾禾的留言')
  await say('顾禾的字','我爸录《留一盏灯》时，录到了椅子拖过地板的声音。我舍不得剪掉。你听，后面还有个人问，“给谁留的座？”','把声音开大一些')
  shot('phone')
  await say('磁带末尾','“给夜班那孩子。他老站着，腿该酸了。”'+(memory[4]?.message?'盒子上还写着“'+memory[4].message+'”。':''),'把五段留言排好')
  await puzzle('时间的背面','按事件发生的先后点选。每张纸背面都藏了一个字。',(root,done)=>register(root,done,entries,true))
  shot('empty')
  await say(clerk,'窗边第三座。避开窗框，往左挪半格……这儿的木板怎么有一道缝？','轻轻按下松动的木板')
  sound('light')
  await say('椅子底下','一张对折了两次的纸掉了出来。纸角有一圈浅浅的油渍，折法跟你小时候的饭钱一模一样。','摊平那张纸')
  shot('wallet')
  const remove=ticket(scene)
  let choice
  try{
    await say('寄存单 · 2059 年 2 月 3 日','保温饭盒，一份。领取人……小林。','翻看备注')
    await say('熟悉的笔迹','饺子里没放香菜。记得给他多拿一包醋。要是他还在生我的气，就放在他坐惯的地方。','看看寄存期限')
    await say(clerk,'等他回来。……妈，你那天也来过这里？','轻轻叠起那张单子')
    choice=await say('值班簿 · 交班前','只剩最后一个夜班。笔尖停在“领取人”那一栏。',['签上自己的名字','给妈妈留一句话'])
  }finally{
    remove()
  }
  shot('empty')
  const note=choice===0?'小林，到了。在窗边第三座。':'妈，我想跟你一起吃。这次我等你。'
  await say('小林的字',note,'把寄存单夹进值班簿末页')
  sound('end')
  return {item:'寄存单',note}
}
