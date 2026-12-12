(function travelApp(){
const root=document.querySelector('#travel'),head=root.querySelector('.tv-head'),body=root.querySelector('.tv-body'),nav=root.querySelector('nav')
const paths={
back:'M16 3l-9 9 9 9',close:'M5 5l14 14M5 19L19 5',
air:'M21 3Q19 1 16 4l-4 4-9-2-1 2 8 5-4 5-3-1-1 1 5 4 1-1-1-3 5-4 5 8 2-1-2-9 4-4Q23 5 21 3Z',
rail:'M3 4h10q4 0 8 10v2H3M3 8h4v4H3m8-4h6m-6 0v4h9M2 20h20M6 16v2m9-2v2',
tour:'M12 8q3 6 0 13M6 22q5-3 12 0M12 8Q5 5 2 11Q3 2 12 6Q8 2 6 3Q11 0 13 6Q18 1 21 5Q16 4 14 8Q21 6 22 13Q18 9 14 10Q17 12 17 16L12 8Q8 11 7 15Q5 11 12 8Z',
kz:'M2 12q0-7 10-8 10 1 10 8v8H2zM2 11h20M9 20v-6h6v6M9 4V2h6v2',
sim:'M4 10V4h11l5 5v11H4v-4M8 8V6m3 2V6m3 2V6M2 14h14m-2-2 2 2-2 2',
home:'M3 9q0-2 2-2h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2zM9 7V3h6v4M8 11a4 4 0 0 0 8 0M7 21v1m10-1v1',
fav:'M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z',
trips:'M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4ZM9 6v2m0 3v2m0 3v2',
profile:'M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M3 21a9 7 0 0 1 18 0Z',
date:'M3 5h18v16H3zM3 10h18M8 3v4m8-2v2',pin:'M12 22Q-3 7 12 2q15 5 0 20M9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
swap:'M7 20V4L4 7m3-3 3 3m7-3v16l-3-3m3 3 3-3',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',plus:'M12 3v18M3 12h18'}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const photo=i=>`./img/travel/${i}.jpg`,img=i=>`<img alt="" src="${photo(i)}">`
const btn=(a,label,cls='')=>`<button type="button" data-go="${a}" class="${cls}">${label}</button>`
const money=n=>Math.round(n).toLocaleString('ru-RU')+' ₸'
const titles={home:'Kaspi Travel',air:'Авиа',rail:'ЖД',tour:'Туры',kz:'Казахстан',sim:'Интернет за границей с eSIM',fav:'Избранное',trips:'Мои поездки',profile:'Профиль',detail:'Об отдыхе',places:'Курорты Казахстана'}
const data={
h:[['Rixos Radamis Sharm El Sheikh',1,1190909,10],['Sultan Gardens Resort',4,925196,14],['Seti Sharm Palm Beach Resort',2,560923,28,4],['Edge By Rotana Sea Beach',6,513566,28,4],['Sunrise Arabian Beach Resort',5,734600,19],['Regency Plaza Aqua Park',3,646482,20],['Savoy Sharm El Sheikh',0,834917,16],['Jaz Mirabel Beach',8,770770,22],['Concorde El Salam Hotel',7,628925,28],['Pickalbatros Luxury Suites',1,533201,25],['Baron Resort',15,763370,17],['Coral Sea Waterworld',6,694500,23]],
c:[['Турция',9,344338,35],['Вьетнам',22,473822,44],['Мальдивы',8,652059,43],['Таиланд',15,608204,42],['Египет',1,366813,27],['Грузия',10,712431,18],['Индия',18,489900,25],['Греция',23,598500,30]],
k:[['Rixos Water World Aktau',3,89900],['Eco Hotel Skala',16,49000],['Eco Glamping',17,45000],['Денсаулық',11,90000],['Sairam Thermal Resort',6,48200],['Санаторий Алатау',10,41000],['Lake Resort',12,38000],['Лесная сказка',16,36000],['Горный домик',17,28000]]}
let state,stack,timer
const saved=new Set(JSON.parse(localStorage.getItem('travel-saved')||'[]'))
const item=key=>data[key[0]][key.slice(1)]
function card(key){
 const type=key[0],[name,pic,price,discount,stars=5]=item(key)
 return btn('item:'+key,`<div class="tv-photo">${img(pic)}${type==='h'?'<span>Египет, Шарм-эль-Шейх</span>':''}${type==='k'?'<b>0-0-12</b>':''}</div>
 <div class="tv-name">${type==='h'?`<small>${stars}*</small>`:''}${name}</div>
 ${type==='k'?'<div>4.8 <em>★</em> 75</div>':''}
 <strong>${money(price)}</strong> <mark>${money(price/24)}</mark> <small>×24</small>
 ${discount?`<div class="tv-cut"><b>-${discount}%</b> <s>${money(price/(1-discount/100))}</s></div>`:''}`,'tv-card')
}
const grid=type=>`<div class="tv-grid">${data[type].map((_,i)=>card(type+i)).join('')}</div>`
const tabs=(labels,index,action)=>`<div class="tv-tabs ${action}">${labels.map((x,i)=>btn(action+':'+i,x,i===index?'on':'')).join('')}</div>`
const offers=()=>tabs(['Рекомендации','🔥 Горящие туры'],state.hot,'offers')+grid(state.hot?'c':'h')
function header(){
 const p=state.page,hero=['air','rail','tour'].includes(p)?'./img/travel/headers.svg#'+p:p==='kz'?photo(11):null
 head.className='tv-head'+(hero!=null?' tv-hero':'')
 head.style.backgroundImage=hero?`linear-gradient(#00326233,transparent),url("${hero}")`:''
 head.innerHTML=`<div class="tv-bar">${p!=='home'?btn('back',icon('back'),'tv-back'):''}${titles[p]}${!['fav','sim'].includes(p)?btn('close',icon('close'),'tv-close'):''}</div>`+
 (p==='home'?`<div class="tv-menu">${['air','rail','tour','kz','sim'].map(k=>btn(k,icon(k)+(k==='sim'?'<sup>NEW</sup>eSIM':titles[k]))).join('')}</div>`:'')+
 (p==='fav'?tabs(['Авиа','Туры','Казахстан'],state.tab,'favorites'):'')
 head.querySelector('.tv-back')?.setAttribute('aria-label','Назад')
 head.querySelector('.tv-close')?.setAttribute('aria-label','Закрыть Travel')
 nav.innerHTML=['home','fav','trips','profile'].map(k=>btn(k,icon(k)+(k==='home'?'Travel':titles[k]),state.active===k?'on':'')).join('')
}

function form(p){
 const tours=p==='tour',row=(i,label,key)=>`<label>${icon(i)}<input name="${key}" placeholder="${label}" aria-label="${label}" required maxlength="60"></label>`
 const date=new Date(),min=new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,10)
 const calendar=(label,key)=>`<label>${icon(key==='end'?'plus':'date')}<span>${label}</span><input type="date" name="${key}" aria-label="${label}" min="${min}" ${key==='start'?'required':''}></label>`
 return `<form class="tv-form"><div class="tv-route">${row(tours?'pin':p,'Откуда','from')}${row(tours?'pin':p,'Куда','to')}${tours?'':btn('swap',icon('swap'),'tv-swap')}</div>
 <div class="tv-dates">${calendar(tours?'Даты поездки':'Туда','start')}${tours?'':calendar('Обратно','end')}</div>
 <label>${icon('profile')}<select aria-label="Пассажиры" name="count">${[1,2,3,4,5,6].map(n=>`<option ${n===(tours?2:1)?'selected':''}>${n} ${tours?(n===1?'взрослый':'взрослых'):(n===1?'пассажир':n<5?'пассажира':'пассажиров')}${p==='air'?', эконом':''}</option>`).join('')}</select></label>
 <button class="tv-primary">Найти ${tours?'туры':'билеты'}</button><output></output></form>`+
 (tours?`<div class="tv-block"><h3>Лучшие предложения по турам</h3><div class="tv-strip">${[0,1,5,2,4,3].map(i=>btn('item:c'+i,img(data.c[i][1])+data.c[i][0]+'<strong>'+money(data.c[i][2])+'</strong>')).join('')}</div></div>`:'')
}
const groups=['Новый год с праздничной программой 🎄','Лечение и отдых в санаториях','Горячие предложения этой зимы 🔥']
function kazakhstan(){
 return `<div class="tv-block">${btn('places',icon('search')+'<div>Все курорты Казахстана<small>19 – 20 декабря, 2 взрослых</small></div>','tv-search')}
 <div class="tv-strip tv-cats">${['Зоны отдыха и домики','Экскурсии','Санатории','Аквапарки, бани и spa','Активный отдых'].map((s,i)=>btn('group:'+ [0,2,1,0,2][i],img([16,10,3,1,21][i])+s)).join('')}</div></div>
 <div class="tv-block"><h3>Где вы хотите отдохнуть?</h3><div class="tv-map">${['Алматы и обл.','Акмолинская обл.','Туркестанская обл.','Чунджа','Кольсай','ВКО','Актау'].map((s,i)=>btn('places',img([17,11,21,10,12,16,15][i])+`<span>${s}</span>`)).join('')}</div></div>`+
 groups.map((name,i)=>`<div class="tv-block" id="tv-group-${i}"><h3>${name}</h3><div class="tv-strip">${[0,1,2].map(j=>card('k'+(3*i+j))).join('')}</div>${btn('places','Показать все','tv-all')}</div>`).join('')
}
function content(){
 const {page:p,tab,key}=state
 if(p==='home')return offers()
 if(['air','rail','tour'].includes(p))return form(p)
 if(p==='kz')return kazakhstan()
 if(p==='places')return '<div class="tv-block">'+grid('k')+'</div>'
 if(p==='detail'){
  const [name,i,price]=item(key)
  return `<div class="tv-block">${img(i)}<h2>${name}</h2><h3>${money(price)}</h3>${btn('save',saved.has(key)?'Убрать из избранного':'В избранное','tv-primary')}<p>Пример предложения. Фото иллюстративное, бронирование недоступно.</p></div>`
 }
 if(p==='fav'){
  const keys=[...saved].filter(k=>['','hc','k'][tab].includes(k[0]))
  return (keys.length?`<div class="tv-block tv-grid">${keys.map(card).join('')}</div>`:`<div class="tv-empty"><div>❤️</div><h2>Здесь будут<br>избранные ${['билеты','туры','места отдыха'][tab]}</h2>${btn(['air','tour','kz'][tab],['Найти билеты','Найти тур','Найти место отдыха'][tab],'tv-primary')}</div>`)+(tab===1?offers():'')
 }
 if(p==='trips')return `<div class="tv-empty"><div>🛂</div><h2>У Вас нет предстоящих<br>поездок</h2>${btn('air','Найти билеты','tv-primary')}</div>`
 if(p==='profile')return `<div class="tv-profile"><details><summary>${icon('profile')}Мои пассажиры</summary>Нет сохранённых пассажиров</details>${btn('sim','<sup>NEW</sup>Мои eSIM<small>Интернет за границей</small>')}<details><summary>Подписки<small>ЖД, Горящие туры</small></summary>Нет активных подписок</details></div>`
 return `<div class="tv-esim"><h2>Купите eSIM и оставайтесь<br>на связи за границей</h2><div class="tv-art">🌐<b>eSIM</b></div>
 <article><b>Выгоднее роуминга</b><p>Выгодные тарифы<br>от 470 ₸ за 1 ГБ</p><b>Быстрое подключение</b><p>Пользуйтесь интернетом сразу после прибытия за границу</p></article>
 <article><h3>Как это работает?</h3><b>До прибытия за границу</b><p>Покупаете и активируете eSIM</p><b>После прибытия за границу</b><p>Включаете роуминг на eSIM и пользуетесь интернетом</p></article>
 <article><details><summary>Kaspi Гид</summary>Для подключения нужен телефон с поддержкой eSIM.</details></article><div>${btn('buy','Купить eSIM','tv-primary')}<output></output></div></div>`
}
function render(delay=0){
 clearTimeout(timer)
 delete root.dataset.launch
 header()
 root.dataset.page=state.page
 body.scrollTop=0
 const show=()=>{
  body.innerHTML=content()
  body.scrollTop=state.scroll||0
  body.querySelector('.tv-swap')?.setAttribute('aria-label','Поменять местами')
  if(state.fields)for(const [k,v] of state.fields){
   const field=body.querySelector('form').elements[k]
   field.value=v
   if(field.type==='date')field.dispatchEvent(new Event('change',{bubbles:true}))
  }
 }
 if(!delay)return show()
 body.innerHTML=['profile','trips'].includes(state.page)?'<i class="tv-spin"></i>':`<div class="tv-skeleton">${state.page==='home'?tabs(['Рекомендации','🔥 Горящие туры'],state.hot,'offers'):''}<div class="tv-grid">${'<i></i>'.repeat(6)}</div></div>`
 timer=setTimeout(show,delay)
}
function launchTravel(){
 clearTimeout(timer)
 stack=[]
 state={page:'home',active:'home',tab:1,hot:0}
 root.dataset.page='home'
 root.dataset.launch='intro'
 body.replaceChildren()
 header()
 root.showModal()
 root.focus({preventScroll:true})
 // Keep the close control live as the splash fades into the navigation.
 timer=setTimeout(()=>{
  root.dataset.launch='nav'
  timer=setTimeout(()=>{
   render()
   root.dataset.launch='photos'
   timer=setTimeout(()=>{delete root.dataset.launch},230)
  },350)
 },1100)
}
function close(){
 clearTimeout(timer)
 root.classList.add('leaving')
 timer=setTimeout(()=>{root.close();root.classList.remove('leaving')},220)
}
function back(){
 if(!stack.length)return close()
 state=stack.pop()
 render()
}
function go(p,key){
 state.scroll=body.scrollTop
 const f=body.querySelector('form')
 if(f)state.fields=[...new FormData(f)]
 if(p==='home')stack=[]
 else stack.push(state)
 state={page:p,active:['fav','trips','profile'].includes(p)?p:p==='detail'?state.active:'home',tab:1,hot:0,key}
 render(({home:550,kz:660,fav:380,trips:500,profile:500})[p])
}
root.addEventListener('click',e=>{
 const target=e.target.closest('[data-go]')
 if(!target||root.classList.contains('leaving'))return
 const [action,arg]=target.dataset.go.split(':')
 switch(action){
 case 'close':return close()
 case 'back':return back()
 case 'item':return go('detail',arg)
 case 'group':return body.querySelector('#tv-group-'+arg).scrollIntoView({behavior:'smooth'})
 case 'offers':state.hot=+arg;state.scroll=0;return render(state.page==='home'?400:0)
 case 'favorites':state.tab=+arg;state.scroll=0;return render(300)
 case 'save':
  if(saved.has(state.key))saved.delete(state.key)
  else saved.add(state.key)
  localStorage.setItem('travel-saved',JSON.stringify([...saved]))
  return render()
 case 'swap':{
  const {from,to}=target.form.elements
  ;[from.value,to.value]=[to.value,from.value]
  return
 }
 case 'buy':body.querySelector('output').textContent='В макете покупка недоступна.';return
 default:if(action!==state.page)go(action)
 }
})
body.addEventListener('change',e=>{
 const field=e.target
 if(field.type!=='date')return
 field.previousElementSibling.textContent=field.value?field.value.split('-').reverse().join('.'):field.getAttribute('aria-label')
 if(field.name==='start'&&field.form.elements.end)field.form.elements.end.min=field.value
})
body.addEventListener('submit',e=>{
 e.preventDefault()
 const {from,to}=e.target.elements
 e.target.querySelector('output').textContent=from.value.trim()===to.value.trim()?'Выберите разные города.':'Поиск по реальным предложениям в макете недоступен.'
})
root.addEventListener('cancel',e=>{e.preventDefault();back()})
for(const launch of document.querySelectorAll('#btn-travel,#srv-btn-travel')){
 launch.addEventListener('click',launchTravel)
 launch.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();launch.click()}
 })
}
})()
