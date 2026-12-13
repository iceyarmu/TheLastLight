import {bell} from './sound.js'
import {face,print} from './art.js'

const colors = [
  ['杏黄','#ffd265'], ['薄荷','#71d8bd'], ['珊瑚','#ff8a73'], ['月白','#fff6d9']
]

// Keep both the colouring sheet and the rubbing in paper coordinates.
function page(root, description) {
  const canvas=document.createElement('canvas')
  canvas.width=960
  canvas.height=520
  canvas.setAttribute('aria-label',description)
  canvas.style.cssText='display:block;position:static;width:100%;height:auto;cursor:crosshair;border:5px solid #ffecc3;touch-action:none'
  root.append(canvas)
  return canvas
}
function row(root) {
  const wrap=document.createElement('div')
  wrap.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin:12px 0 0'
  root.append(wrap)
  return wrap
}
function button(wrap,text,select) {
  const btn=document.createElement('button')
  btn.type='button'
  btn.textContent=text
  btn.style.cssText='font:inherit;font-size:clamp(13px,1.4vw,17px);padding:8px 12px;border:1px solid #ffe4b98c;border-radius:5px;background:#122338;color:#fff2d8'
  btn.onclick=select
  wrap.append(btn)
  return btn
}
function position(canvas,e){
  const r=canvas.getBoundingClientRect()
  return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]
}

function street(ctx,inks,mark) {
  const ink='#1e324d'
  const [moon,ward,store]=inks.map(id=>colors[id]?.[1]||'#f8ebc9')
  const sky=ctx.createLinearGradient(0,0,0,450)
  sky.addColorStop(0,'#17274e')
  sky.addColorStop(1,'#568cac')
  ctx.fillStyle=sky
  ctx.fillRect(0,0,960,520)
  ctx.lineCap='round'
  ctx.lineJoin='round'
  function box(x,y,w,h,fill,border=0) {
    ctx.fillStyle=fill
    ctx.fillRect(x,y,w,h)
    if(border){
      ctx.lineWidth=border
      ctx.strokeStyle=ink
      ctx.strokeRect(x,y,w,h)
    }
  }
  function line(x,y,a,b,width,color=ink) {
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(a,b)
    ctx.stroke()
  }
  function text(s,x,y,px,color) {
    ctx.fillStyle=color
    ctx.textAlign='center'
    ctx.font='bold '+px+'px KaiTi,serif'
    ctx.fillText(s,x,y)
  }
  function glow(x,y,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,119)
    g.addColorStop(0,color+'88')
    g.addColorStop(1,color+'00')
    box(x-120,y-120,240,240,g)
  }
  for(let i=0;i<80;i++){
    const x=i*127%960,y=(i*33+i*i*17)%263
    line(x,y,x+2,y+2,3,'#ffedc3af')
    if(i%7===0)text('✦',x,y,27,'#fff2ca')
  }
  for(let i=0;i<13;i++){
    const top=240+Math.sin(i*5)*50
    box(i*81,top,82,410-top,'#2a476b')
    for(let j=0;j<7;j++)box(i*81+15+35*(j%2),top+22+19*j,15,11,'#d5ad7d66')
  }
  if(inks[0]!=null)glow(443,107,moon)
  ctx.fillStyle=moon
  ctx.beginPath()
  ctx.arc(448,108,73,-.41,1.45*Math.PI)
  ctx.bezierCurveTo(390,115,476,165,515,78)
  ctx.fill()
  text('★',478,82,33,moon)
  box(0,410,960,110,'#526b87')
  for(let i=0;i<12;i++)line(i*90,448,i*90+48,448,6,'#f4e6c097')
  for(let i=0;i<95;i++){
    const x=(i*89)%960
    const glow=x<410?store:ward
    const y=417+(i*27)%100
    if(x<420||x>614)line(x,y,x+(i%7)*8,y,4,glow+'56')
  }
  // The opposite window, with the nurse's flower.
  box(603,85,315,326,'#78a1a3',7)
  box(584,70,349,31,'#b0d8cb',7)
  text('市 立 医 院',762,153,35,ink)
  if(inks[1]!=null)glow(766,222,ward)
  box(649,177,222,109,ward,7)
  box(728,249,64,33,'#50787c')
  text('●',758,253,57,ink)
  text('✿',784,230,23,'#f29843')
  line(701,178,701,284,7)
  line(819,178,819,284,7)
  box(642,313,93,98,'#32516b',6)
  box(764,313,93,98,'#32516b',6)
  // The red stool by the glass is a clue for the later nights.
  box(55,260,372,152,'#bd7754',7)
  box(36,213,407,69,'#ffe7a1',7)
  text('朝 夕 便 利 店',231,257,32,ink)
  line(45,273,434,273,7,'#008573')
  if(inks[2]!=null)glow(278,345,store)
  box(81,295,98,117,'#4c7585',6)
  box(199,295,201,99,store,6)
  line(377,296,377,393,5)
  line(243,354,243,390,5)
  line(268,354,268,390,5)
  line(234,354,277,354,13,'#b74031')
  text(mark==='星星'?'★':'☀',336,364,51,'#ae472d')
  ctx.setLineDash([7,13])
  ctx.strokeStyle='#f7e5b4'
  ctx.beginPath()
  ctx.moveTo(394,331)
  ctx.bezierCurveTo(562,358,475,188,649,216)
  ctx.stroke()
  ctx.setLineDash([])
  text('阿澈   八岁',831,495,30,'#ffeabb')
  for(const [i,[x,y]] of [[433,107],[760,227],[297,340]].entries()){
    if(inks[i]!=null)continue
    ctx.fillStyle='#133757'
    ctx.beginPath()
    ctx.arc(x,y,27,0,2*Math.PI)
    ctx.fill()
    text('+',x,y+15,45,'#ffeabb')
  }
}

function colourSheet(game,mark){
  return game.puzzle('窗边的画','选一支彩铅，点画里的三个加号上色。还可以在天空里画上星星。',(root,done)=>{
    const canvas=page(root,'小阿澈的手绘街景')
    const ctx=canvas.getContext('2d')
    const palette=row(root)
    const tools=row(root)
    const inks=[null,null,null]
    const marks=[]
    let active=0
    const swatches=colors.map(([name,color],i)=>{
      const pencil=button(palette,name,()=>{
        active=i
        refresh()
      })
      pencil.style.color= '#14263c'
      pencil.style.background=color
      return pencil
    })
    const regions=['纸月亮','病房','便利店'].map((label,i)=>button(tools,label,()=>paint(i)))
    const finish=button(tools,'收好画',()=>done({color:colors[inks[2]][0],stars:marks.length,canvas}))
    finish.style.background='#ab633e'
    function refresh(){
      street(ctx,inks,mark)
      for(const [x,y,id] of marks){
        ctx.fillStyle=colors[id][1]
        ctx.font='36px Georgia'
        ctx.fillText('✦',x,y+12)
      }
      swatches.forEach((p,i)=>{
        p.style.outline=i===active?'2px solid #fff8eb':'none'
        p.style.outlineOffset='2px'
        p.setAttribute('aria-pressed',String(i===active))
      })
      regions.forEach((b,i)=>{
        b.style.color=colors[inks[i]]?.[1]||'#fff2d8'
        b.style.borderBottomWidth=inks[i]==null?'1px':'4px'
      })
      finish.disabled=inks.includes(null)
      finish.style.opacity=finish.disabled?'0.4':'1'
    }
    function paint(i){
      const fresh=inks[i]==null
      inks[i]=active
      if(fresh)active=(active+1)%colors.length
      bell([392+i*104],.11,.065)
      refresh()
    }
    canvas.onclick=e=>{
      const [x,y]=position(canvas,e)
      if(x>335&&x<539&&y<185)paint(0)
      else if(x>590&&y>80&&y<410)paint(1)
      else if(x<460&&y>190)paint(2)
      else if(y<212){
        if(marks.length>=45)marks.shift()
        marks.push([x,y,active])
        refresh()
      }
    }
    refresh()
  })
}

function readMoon(game){
  return game.puzzle('纸月亮的背面','拖动铅笔在纸上涂抹，或逐行拓印。',(root,done)=>{
    const canvas=page(root,'月亮上的三行铅笔拓印')
    const ctx=canvas.getContext('2d')
    const words=['阿澈小画家，','六床的孩子问，那把椅子能坐吗？','我说能。那是你给他留的。']
    const tools=row(root)
    const progress=document.createElement('span')
    tools.append(progress)
    const tiles=words.map(()=>new Set())
    const complete=i=>tiles[i].size>=9
    const rub=button(tools,'拓印一行',()=>{
      const i=tiles.findIndex((_,row)=>!complete(row))
      if(i>=0){
        for(let x=0;x<12;x++)tiles[i].add(x)
        draw()
        bell([480+i*70],.09,.07)
      }
    })
    const flip=button(tools,'翻回正面',()=>done(true))
    function draw(){
      ctx.fillStyle='#f8e6b9'
      ctx.fillRect(0,0,960,520)
      ctx.fillStyle='#c17955'
      ctx.font='28px KaiTi, serif'
      ctx.fillText('市立医院   /   儿科值班记录纸',62,58)
      for(const [i,phrase] of words.entries()){
        const y=100+i*114
        ctx.fillStyle='#c8a579'
        ctx.fillRect(61,y+78,836,2)
        ctx.save()
        ctx.beginPath()
        if(complete(i))ctx.rect(59,y,841,80)
        else for(const x of tiles[i])ctx.rect(59+x*70,y,71,80)
        ctx.clip()
        ctx.strokeStyle='#5b526123'
        ctx.lineWidth=3
        for(let x=25;x<914;x+=5){
          ctx.beginPath()
          ctx.moveTo(x,y+8*Math.sin(x))
          ctx.lineTo(x+47,y+82+7*Math.cos(x))
          ctx.stroke()
        }
        ctx.fillStyle='#304962'
        ctx.font='bold 47px KaiTi, serif'
        ctx.fillText(phrase,70,y+60)
        ctx.restore()
      }
      const count=tiles.filter((_,i)=>complete(i)).length
      progress.textContent='已读出 '+count+' / 3 行'
      flip.hidden=count!==3
      rub.hidden=count===3
      if(count===3)ctx.fillText('小宇妈妈  ·  1998 年 7 月 18 日',430,471)
    }
    function reveal(e){
      const [x,y]=position(canvas,e)
      const index=Math.floor((y-80)/114)
      if(!tiles[index])return
      const mid=Math.floor((x-59)/70)
      for(let i=mid-1;i<=mid+1;i++)if(i>=0&&i<12)tiles[index].add(i)
      draw()
    }
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId); reveal(e)}
    canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))reveal(e)}
    draw()
  })
}

export async function night2(game) {
  const {actor,shot,prop,clock,cut,say,sound,hold}=game
  const child='阿澈 · 8 岁'
  const artist='阿澈 · 38 岁'
  const oldDate='1998.07.17'
  const newDate='2028.07.17'
  const mark=game.memory?.[1]?.mark||'太阳'
  const firstNight=game.memory?.[1]?.item
  clock(oldDate,'19:14','一支铅笔')
  actor('youngArtist','counter')
  shot('counter')
  sound('door')
  await say('手背贴着胶布的孩子','哥哥，你们的彩铅能拆开卖吗？我只够买一支。','问他要什么颜色')
  shot('kid')
  await say(child,'灯亮起来的颜色。要能隔着很远的雨，也看得见。','递给他一张试色纸')
  await say(child,'我叫阿澈。昨天晚上我还在对面医院呢。爸妈没赶上车，我抓着一个阿姨的袖口，一夜都没敢松手。','她头发上有朵小花吗？')
  actor('youngArtist','counter','happy')
  await say(child,'对！她剪了个月亮贴在玻璃上。等到下班了还陪着我。','望向对面')
  shot('window')
  await say(child,'她老往窗外看，说有一颗小太阳在这家店里等她。我以为是个灯泡。','告诉他，小太阳叫小宇')
  actor('youngArtist','counter','sad')
  shot('kid')
  await say(child,'……是跟我一样大的小孩吗？','告诉他，那晚小宇一直坐在窗边')
  await say(child,'我以为她的袖子只有我一个人拉着。','陪他坐一会儿')
  await hold(540)
  const explain=await say('阿澈把硬币攥在手心里','我想画一张画送给阿姨。可是小宇，他会不会讨厌我？',['讲讲两根吸管','说说那盏招牌灯'])
  if(explain===0){
    await say('店员 · 小林','他只买得起一盒牛奶，就要了两根吸管。你猜，他要是知道你也在等，会要几根？','看他掰着指头算')
    actor('youngArtist','counter','happy')
    await say(child,'三根！可是三个人要挤得脸都贴在一起才行。','摊开他带来的画纸')
  }else{
    await say('店员 · 小林','那晚一停电，他就来找我。求我别关招牌灯，好让妈妈抬起头，就知道他还在。','把那盏灯指给他看')
    actor('youngArtist','counter','happy')
    await say(child,'原来那是他留的啊。阿姨让我盯着那盏灯看，数到第八下，我就不怕了。','摊开他带来的画纸')
  }
  clock(oldDate,'19:28','窗边的椅子')
  shot('counter')
  await say('柜台前','常来量尺寸的王工把尺子借给了阿澈。他是这家店的设计师，爱把铅笔夹在耳朵上。','请王工帮忙画一下窗户')
  await say('王工','小画家，窗沿给你画好了。我再给你添一把红椅子。店里已经摆好了，画里也该有。','拿出整盒彩铅给他试色')
  await say(child,'哥哥，借我点颜色吧。我画天，你画灯。','一起上色')
  const art=await colourSheet(game,mark)
  const painting=print(1000,560,c=>{
    c.fillStyle='#fbe4bd'
    c.fillRect(0,0,1000,560)
    c.drawImage(art.canvas,20,20)
  })
  const paper=face(game.scene,painting,1.54,.937,1.26,.437,.245)
  paper.rotation.x=-Math.PI/2
  paper.rotation.z=Math.PI+.035
  try{
    shot('wallet')
    await say(child,'原来这就是灯亮起来的颜色。'+art.color+'。'+(art.stars?'我数过了，你还给我画了'+art.stars+'颗星星。':''),'看那扇窗')
    await say('小林',firstNight?'昨夜，我给小宇妈妈留了张'+firstNight+'。画上的小'+mark+'，和牛奶盒上的一模一样。':'窗户上画着一颗小'+mark+'。窗边的椅子还是空的。','问他，椅子要留给谁')
    shot('kid')
    const seatIndex=await say(child,'我本来想把自己画上去。可是我今天出院了。那……',['留给小宇','留给下一位小朋友'])
    const seat=seatIndex?'下一位小朋友':'小宇'
    await say(child,seatIndex?'那我就不写名字了。下一个人可能也要等很久。':'他坐累了，可以让别人也坐一下。对吧？','把那支彩铅削尖，送给他')
    await say(child,'我能叫自己画家吗？我们美术老师说，画家都有一整盒颜色。','当然。你已经有第一幅画了')
    await cut('那天晚上　·　交班前',()=>{
      actor('youngArtist',null)
      actor('mother','counter')
      shot('adult')
      clock(oldDate,'21:13','第一幅画')
    })
    sound('door')
    await say('小宇妈妈','这张画，是昨晚那个攥着我袖口的孩子送来的？','指给她看那把椅子')
    await say('小宇妈妈','他说躺在床上，窗子太高，只看得见天。要我把画贴低一点，他就也能看见小宇等我的地方了。','请她把画带回病房')
    await say('小宇妈妈','好，贴在六床的床头。我得留张纸，给小画家写句回信。','帮她把画卷好')

    await cut('三十年后　·　拆窗的第二天',()=>{
      actor('mother',null)
      actor('visitor','counter','sad')
      prop('moon',true)
      paper.visible=false
      clock(newDate,'20:22','没有颜色的画家')
      shot('adult')
    })
    sound('door')
    await say(artist,'昨天坐在这里听小宇说他妈妈的事。我想起我八岁那年，也在这里见过你。','问他，医院的墙画完了吗？')
    shot('close')
    await say(artist,'还没。我本来交了张满墙都是鲸鱼的图。可等我把六床挪开，旧墙上掉下来一张发黄的纸。','接过那幅旧画')
    prop('moon',false)
    paper.visible=true
    shot('wallet')
    await say(artist,art.color+'的灯。一把红椅子。'+(art.stars?'还有你画的星星，一颗都没少。':'王工的铅笔印还在。'),'问他为什么一直回来给儿科画画')
    await say(artist,'小时候我总想，她会不会把画揉了扔掉？我拿不准。后来每回医院征集壁画，我都投一张。','听他说下去')
    shot('adult')
    paper.visible=false
    prop('moon',true)
    await say(artist,'就想着哪天能碰到她，问一句。昨天小宇说，她上个月走了。','把月亮翻过来')
    shot('wallet')
    await say(artist,'等一下。月亮背后有笔尖压出来的印子。她是把回信垫在这上面写的？','借他一支铅笔，轻轻拓印')
    await readMoon(game)
    actor('visitor','counter','sad')
    shot('close')
    await hold(750)
    await say(artist,'……她真的叫我小画家。','等他再看一遍')
    await say(artist,seatIndex?'下一位小朋友。真的有人坐了那把椅子。':'当年说好给小宇留的。原来，他那么早就把椅子让给别人了。','问他要把鲸鱼画在哪儿')
    actor('visitor','counter','happy')
    await say(artist,'天花板！鲸鱼就画在天花板上。躺着也能看。窗边这面墙，我知道该画什么了。','把旧画交给他')
    await say(artist,'画这家店，沿着窗户多画几把椅子。一张床对着一把。','那把红的呢？')
    await say(artist,'还放六床那儿。这次我想当个没有颜色的画家。椅子都只勾个边，颜色留给孩子们自己挑。','收起彩铅')
    await say(artist,'这弯月亮就寄存在这里吧。下次有小孩来买彩铅，买不起一盒的那种，麻烦你跟他说一声。','说什么？')
    await say(artist,'小画家，你想要什么颜色？','替阿澈收好纸月亮')
    sound('end')
    return {item:'纸月亮',color:art.color,seat,note:art.color+'的灯下，留给'+seat+'的红椅子一直在六床窗边。'}
  }finally{
    paper.removeFromParent()
    painting.map.dispose()
    painting.dispose()
    prop('moon',false)
  }
}
