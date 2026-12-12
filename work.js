(() => {
const root = document.querySelector('#work')
const $ = selector => root.querySelector(selector)
const paths = {
  close:'M6 6l12 12M18 6 6 18', search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
  pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  down:'M5 9l7 7 7-7',next:'M9 5l7 7-7 7',
  filters:'M3 5h12m4 0h2M3 12h3m4 0h11M3 19h10m4 0h4M19 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M10 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  jobs:'M1 6h4M1 11h3M1 16h4M21 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 4 5',
  heart:'M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z',
  chat:'M4 4H20Q23 4 23 7V17Q23 20 20 20H4Q1 20 1 17V7Q1 4 4 4ZM2 6l10 8L22 6',
  user:'M7 7a5 5 0 1 1 10 0 5 5 0 1 1-10 0ZM2 21q0-8 10-8t10 8Z',
  bag:'M2 7h20v14H2zM8 7V4h8v3M2 11q10 5 20 0',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3'
}
const icon = (name,filled=false) => `<svg viewBox="0 0 24 24" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const button = (action,label,cls='',aria='') => `<button type="button" data-act="${action}" class="${cls}" ${aria?'aria-label="'+aria+'"':''}>${label}</button>`
const close = button('close',icon('close'),'close','Закрыть')
const search = (name,label) => `<label class="search">${icon('search')}<input name="${name}" type="search" placeholder="${label}" aria-label="${label}"></label>`
const titles = {city:'Город',role:'Профессия',pay:'Зарплата',hours:'График работы',experience:'Опыт работы',period:'Период оплаты',industry:'Сфера деятельности',language:'Знание языков',near:'Рядом',remote:'Удаленная работа',student:'Подходит студентам'}
const popular = ['Курьер','Продавец-консультант','Менеджер по продажам','Водитель','Медсестра / медбрат','Врач','Учитель-преподаватель','Военнослужащий','Официант / официантка','Администратор']
const options = {
  city:['Актау','Алматы','Астана','Атырау','Караганда','Кызылорда','Шымкент'],
  role:[...popular,...'Автомеханик|Агент|Адвокат|Агроном|Аналитик|Архитектор|Бариста|Бармен|Бетонщик|Блогер|Бухгалтер|Вакуумщик|Визажист|Воспитатель|Грузчик|Дворник|Директор|Домработник / домработница|Журналист|Заместитель управляющего|Инженер|Кассир|Маркетолог|Оператор|Парикмахер|Повар|Программист|Сварщик|Секретарь|Строитель|Юрист'.split('|')].sort((a,b)=>a.localeCompare(b,'ru')),
  hours:['Полный день','Неполный день','Сменный график'],
  experience:['Нет опыта','Менее 1 года','От 1 до 3 лет','От 3 до 6 лет','Более 6 лет'],
  period:['За месяц','За смену','За день','За час'],
  industry:['Гостиницы, рестораны, общепит, кейтеринг','Медицина, фармацевтика, аптеки','Перевозки, логистика, склад, ВЭД','Образовательные учреждения','Розничная торговля','Красота, фитнес, спорт','Продукты питания / пища','Автомобильный бизнес','Строительство, недвижимость, эксплуатация, проектирование','Такси','IT и связь','Маркетинг','Банки'],
  language:['Казахский','Русский','Английский']
}
// Локальные примеры для макета. Суммы указаны в тысячах тенге.
const jobs = [
 ['Менеджер в торговый зал',150,450,3,0,'Менеджер по продажам в шоурум (двери и интерьерные перегородки). Опыт в продажах приветствуется.','30-й микрорайон, 171/6',2.15,'8 декабря',4,popular[2]],
 ['Менеджер по продажам',250,1000,0,0,'Здравствуйте! Сейчас наша компания активно ищет сотрудников в отдел продаж.','17-й микрорайон, 27',2.6,'23 ноября',4,popular[2]],
 ['Инженер по охране труда и ТБ',230,500,2,0,'Проведение инструктажей, контроль условий труда и ведение документации.','22-й квартал, 3',11.85,'20 ноября',8,'Инженер'],
 ['Продавец-консультант',150,200,1,0,'Консультация покупателей и помощь в выборе парфюмерии.','12-й микрорайон',2.7,'18 ноября',5,popular[1]],
 ['Продавец-консультант в магазине одежды',250,250,1,2,'Работа в торговом зале, консультирование клиентов и выкладка товара.','14-й микрорайон, 29А, 51',1.9,'21 ноября',4,popular[1]],
 ['Водитель-экспедитор',0,0,1,0,'Доставка и развозка товара по торговым точкам и магазинам. Контроль своевременной доставки.','микрорайон 25, 80',2.05,'21 ноября',2,'Водитель'],
 ['Администратор',90,120,2,2,'В центр «Здоровый Спорт» требуется администратор.','15-й микрорайон',1.8,'16 ноября',5,'Администратор'],
 ['Менеджер отдела маркетинга',0,0,4,1,'Разработка рекламных кампаний и анализ результатов.','29-й микрорайон, 212/2',1.2,'9 декабря',11,'Маркетолог'],
 ['Официант',250,300,2,0,'В ночной клуб Montana Blanca требуются официанты. Опыт работы приветствуется.','7-й микрорайон, 45',2.05,'9 декабря',0,popular[8]],
 ['Оператор ПК, базы данных',250,250,0,1,'Ввод и обработка информации, сверка данных. Возможна удаленная работа.','Центр',2,'7 декабря',10,'Оператор'],
 ['Кассир',180,220,0,2,'Обслуживание покупателей на кассе. Обучение на месте.','11-й микрорайон',1.6,'6 декабря',4,'Кассир'],
 ['Курьер',12,18,0,1,'Доставка заказов по городу. Оплата за смену.','Центр',1.1,'5 декабря',2,'Курьер'],
 ['Оператор Kaspi.kz',220,320,0,0,'Консультации клиентов и помощь в работе с сервисами Kaspi.kz.','Центр',3,'3 декабря',12,'Оператор']
].map(([name,min,max,exp,hours,desc,address,km,date,industry,role],id)=>({
 id,name,min,max,desc,address,km,date,role,city:'Актау',experience:options.experience[exp],hours:options.hours[hours],
 period:options.period[role==='Курьер'?1:0],industry:options.industry[industry],near:km<=2,
 remote:industry===10,student:exp===0 && hours!==0,language:['Казахский','Русский']
}))
const defaults = () => ({city:'Актау',pay:'',role:[],hours:[],industry:[],period:[],experience:[],language:[],near:false,remote:false,student:false})
let filters=defaults(), tab=0, query='', results=false, timer, stack=[]
const saved=new Set()
const money = value => Number(value).toLocaleString('ru-RU')
const matches = f => jobs.filter(j => {
  if(query && ![j.name,j.desc,j.role].join(' ').toLowerCase().includes(query.toLowerCase().trim())) return false
  return Object.entries(f).every(([key,value])=>{
    if(key==='pay') return !Number(value) || j.max*1000>=Number(value)
    if(Array.isArray(value)) return !value.length || value.some(v=>Array.isArray(j[key])?j[key].includes(v):j[key]===v)
    return !value || j[key]===value
  })
})
function caption(f){
  const n=matches(f).length
  if(n===jobs.length) return 'Показать 1 357 вакансий'
  return 'Показать '+n+' '+(n===1?'вакансию':n>=2 && n<=4?'вакансии':'вакансий')
}
function card(j,expanded=false){
  const active=saved.has(j.id)
  const price=j.max?money(j.min*1000)+(j.max!==j.min?' - '+money(j.max*1000):'')+' ₸':'Договорная'
  return `<article><div class="spread">${expanded?j.name:button('job:'+j.id,j.name,'job-title')}${button('save:'+j.id,icon('heart',active),'heart'+(active?' active':''),active?'Убрать из избранного':'В избранное')}</div>
  <strong>${price}</strong><div class="line">${icon('bag')} ${j.experience.toLowerCase()}　${icon('clock')} ${j.hours.toLowerCase()}</div>
  <p class="${expanded?'':'preview'}">${j.desc}</p><small class="spread">${j.city}, ${j.address}<span>➤ ${j.km} км</span></small><small>${j.date}</small></article>`
}
const quick=['Начало карьеры','Неполный день','Кассир','Водитель','Официант, Бармен','Работа рядом']
function home(){
  const field=k=>button('open:'+k,'<span>'+((k==='pay'?filters.pay && money(filters.pay)+' ₸':filters[k].join(', '))||titles[k])+'</span>'+icon('down'),'field')
  return button('open:city',icon('pin')+filters.city,'city')+`
    <div class="form"><h2>Какую работу вы ищете?</h2>${field('role')}
    <div class="pair">${field('pay')}${field('hours')}${button('open:all',icon('filters'),'adjust','Фильтр')}</div>
    ${button('results',caption(filters),'primary')}</div>
    <div class="content"><h2>Популярные запросы</h2><div class="tiles">${quick.map((text,i)=>button('quick:'+i,`<img src="./img/work-tiles.png" style="--x:${[-1,-108,-215][i%3]}%;--y:${i<3?-4:-114}%" alt="${text}">`)).join('')}</div>
    <h2>Работа в известных компаниях</h2>${button('company','<img src="./img/work-career.png" alt="Карьерный рост в Kaspi.kz">','banner')}
    <h2>Вас могут заинтересовать</h2>${list(jobs)}</div>`
}
function list(items){
  return items.length?items.map(j=>card(j)).join(''):'<p>Вакансий нет</p>'
}
const labels=['Вакансии','Избранное','Чат','Кабинет']
function render(){
  const other=[null,list(jobs.filter(j=>saved.has(j.id))),'Пока нет сообщений','Профиль не заполнен']
  const feed=tab?other[tab]:button('open:all','Фильтр '+icon('filters'),'city')+button('reset','Сбросить','city')+list(matches(filters))
  root.innerHTML=`<header>${search('query','Поиск по вакансиям')}${close}</header>
  <div class="scroll">${!tab&&!results?home():`<div class="content"><h2>${labels[tab]}</h2>${feed}</div>`}</div>
  <nav>${['jobs','heart','chat','user'].map((name,i)=>button('tab:'+i,icon(name)+labels[i],i===tab?'active':'')).join('')}</nav>`
  $('[name=query]').value=query
}

const current=()=>stack.at(-1)
function group(title,body){
  return '<div class="group">'+(title?'<h3>'+title+'</h3>':'')+body+'</div>'
}
function chips(key,values=options[key]){
  return '<div class="chips">'+values.map(v=>button('pick:'+key+':'+options[key].indexOf(v),v)).join('')+'</div>'
}
function choices(key,term=''){
  return options[key].map((v,i)=>v.toLowerCase().includes(term.toLowerCase().trim())?
    button('pick:'+key+':'+i,'<i></i>'+v,'choice'):'').join('') || 'Ничего не найдено'
}
function amount(f){
  return `<label class="amount">от<input name="pay" inputmode="numeric" placeholder="0" value="${f.pay}"></label>`
}
function panel(f){
  const more=k=>button('open:'+k,'Показать все'+icon('next'),'more')
  const toggle=k=>group('',button('toggle:'+k,titles[k]+'<i></i>','spread switch'))
  return group('',button('open:city','<span>Город<small>'+f.city+'</small></span>'+icon('next'),'spread switch'))+
    group(titles.role,chips('role',popular)+more('role'))+group(titles.hours,chips('hours'))+toggle('near')+
    group('Желаемая зарплата',amount(f))+group(titles.experience,chips('experience'))+group(titles.period,chips('period'))+
    toggle('remote')+toggle('student')+group(titles.industry,chips('industry',options.industry.slice(0,9))+more('industry'))+
    group(titles.language,chips('language'))
}
function sync(){
  const {draft,el}=current()
  for(const item of el.querySelectorAll('[data-act^="pick:"],[data-act^="toggle:"]')){
    const [type,k,i]=item.dataset.act.split(':')
    const on=type==='toggle'?draft[k]:k==='city'?draft.city===options.city[i]:draft[k].includes(options[k][i])
    item.classList.toggle('selected',on)
    item.setAttribute('aria-pressed',String(on))
    if(item.matches('.choice')) item.querySelector('i').textContent=on?'✓':''
  }
  if(current().key==='all') el.querySelector('footer button').textContent=caption(draft)
}
function openSheet(key,id){
  const draft=structuredClone(current()?.draft || filters)
  const el=document.createElement('div')
  el.className='shade'
  stack.push({el,key,draft})
  const all=key==='all', detail=key==='job'
  const searchable=['city','role','industry'].includes(key)
  const head=all?`<header>${button('back','Отмена')}<b>Фильтр</b>${button('clear','Сбросить')}</header>`:
    `<h2 class="spread">${detail?'Вакансия':titles[key]}${button('back',icon('close'),'','Закрыть')}</h2>`
  const body=all?panel(draft):detail?group('',card(jobs[id],true)):key==='pay'?group('',amount(draft)):
    (key==='role'?group('Популярные',chips('role',popular)):'')+group(key==='role'?'Все':'','<div class="choices">'+choices(key)+'</div>')
  const actions=(all?'':button('clear','Сбросить','secondary'))+button('apply',all?caption(draft):key==='pay'?'Применить':'Выбрать','primary')
  el.innerHTML=`<section role="dialog" aria-modal="true" class="sheet ${all?'panel':''}">${head}${searchable?search('term','Поиск'):''}
  <div class="scroll">${body}</div>${detail?'':'<footer>'+actions+'</footer>'}</section>`
  root.append(el)
  sync()
  el.querySelector('button').focus({preventScroll:true})
}
function pop(){
  stack.pop()?.el.remove()
}
function back(){
  if(stack.length) pop()
  else if(tab || results){tab=0;results=false;query='';render()}
  else root.close()
}
function showResults(){
  tab=0
  results=true
  render()
}
root.addEventListener('click',e=>{
  if(e.target.matches('.shade')) return pop()
  const target=e.target.closest('button[data-act]')
  if(!target) return
  const [action,k,i]=target.dataset.act.split(':')
  const layer=current(), f=layer?.draft
  switch(action){
    case 'close': root.close();break
    case 'back': back();break
    case 'open': openSheet(k);break
    case 'job': openSheet('job',k);break
    case 'save': {
      const id=Number(k)
      if(saved.has(id)) saved.delete(id)
      else saved.add(id)
      root.querySelectorAll('[data-act="save:'+id+'"]').forEach(b=>{
        b.classList.toggle('active',saved.has(id))
        b.innerHTML=icon('heart',saved.has(id))
        b.setAttribute('aria-label',saved.has(id)?'Убрать из избранного':'В избранное')
      })
      if(tab===1) $('.scroll .content').innerHTML='<h2>Избранное</h2>'+list(jobs.filter(j=>saved.has(j.id)))
      break
    }
    case 'pick': {
      const v=options[k][i]
      if(k==='city') f.city=v
      else f[k]=f[k].includes(v)?f[k].filter(x=>x!==v):[...f[k],v]
      sync()
      break
    }
    case 'toggle': f[k]=!f[k];sync();break
    case 'clear': {
      const key=layer.key
      if(key==='all') Object.assign(f,defaults())
      else f[key]=defaults()[key]
      const input=layer.el.querySelector('[name=pay]')
      if(input) input.value=''
      if(key==='all') layer.el.querySelector('.scroll').innerHTML=panel(f)
      sync()
      break
    }
    case 'apply':
      pop()
      if(current()){
        current().draft=f
        current().el.querySelector('.switch small').textContent=f.city
        sync()
      } else {
        filters=f
        if(layer.key==='all') showResults()
        else render()
      }
      break
    case 'results': showResults();break
    case 'reset': filters=defaults();query='';results=false;render();break
    case 'tab': tab=Number(k);query='';results=false;render();break
    case 'company': filters=defaults();query='Kaspi.kz';showResults();break
    case 'quick':
      filters={...defaults(),city:filters.city,...[
        {experience:['Нет опыта']},{hours:['Неполный день']},{role:['Кассир']},
        {role:['Водитель']},{role:[popular[8],'Бармен']},{near:true}
      ][k]}
      query=''
      showResults()
  }
})
root.addEventListener('input',e=>{
  const t=e.target
  if(t.name==='query') query=t.value
  if(t.name==='pay'){
    t.value=t.value.replace(/\D/g,'').slice(0,10)
    current().draft.pay=t.value
    sync()
  }
  if(t.name==='term'){
    const {el,key}=current()
    const popularGroup=el.querySelector('.chips')?.parentElement
    if(popularGroup) popularGroup.hidden=!!t.value
    el.querySelector('.choices').innerHTML=choices(key,t.value)
    el.querySelector('.scroll').scrollTop=0
    sync()
  }
})
root.addEventListener('keydown',e=>{
  if(e.key==='Enter' && e.target.name==='query') showResults()
  if(e.key==='Enter' && e.target.name==='pay') current().el.querySelector('[data-act=apply]').click()
})
root.addEventListener('cancel',e=>{e.preventDefault();back()})
root.addEventListener('close',()=>{
  if(root.open) return
  clearTimeout(timer)
  stack=[]
  root.replaceChildren()
})
function launch(){
  if(root.open) return
  clearTimeout(timer)
  stack=[]
  tab=0
  results=false
  query=''
  filters=defaults()
  render()
  root.insertAdjacentHTML('beforeend',`<div class="intro" role="status">${close}<img src="./img/work-intro.png" alt="">Kaspi Работа<div class="spinner"></div></div>`)
  $('.intro button').autofocus=true
  root.showModal()
  timer=setTimeout(()=>$('.intro')?.remove(),1250)
}
for(const entry of document.querySelectorAll('#btn-work,#srv-btn-obyavleniya,#srv-btn-rabota')){
  entry.setAttribute('role','button')
  entry.tabIndex=0
  entry.addEventListener('click',launch)
  entry.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();launch()}
  })
}
})()

