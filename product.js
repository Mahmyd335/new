(() => {
  const dialog = document.createElement('dialog')
  dialog.id = 'product-page'
  dialog.setAttribute('aria-label','Магазин')
  const host = document.createElement('div')
  dialog.append(host)
  document.body.append(dialog)
  const view = host.attachShadow({mode:'open'})
  view.innerHTML = '<link rel="stylesheet" href="./product.css?v=100"><div id="page"></div>'
  const $ = s => view.querySelector(s)
  const page = $('#page')
  const cards = [...document.querySelectorAll('[data-item]')]
  const items = new Map()
  const read = (key,fallback) => {
    try { return JSON.parse(localStorage.getItem('shop.'+key)) ?? fallback }
    catch { return fallback }
  }
  const save = (key,value) => {
    try { localStorage.setItem('shop.'+key,JSON.stringify(value)) } catch {}
  }
  const fav = new Set(read('favorites',[]))
  const cart = read('basket',{})
  const helpful = new Set(read('helpful',[]))
  let recent = read('recent',cards.filter(c=>c.matches('.box4-new')).map(c=>+c.dataset.item))
  const fmt = n => Number(n).toLocaleString('ru-RU')+' ₸'
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  for (const data of window.shopCatalog) {
    const node = document.querySelector('.product-card[data-item="'+data.id+'"]') || document.querySelector('[data-item="'+data.id+'"]')
    const text = s => node.querySelector(s)?.textContent.trim() || ''
    const link = node.querySelector('.product-source')
    const name = text('.product-source,.box4-name')
    const image = node.querySelector('img').getAttribute('src')
    const price = Number(text('.product-price,.box4-price').replace(/\D/g,''))
    const count = Number(text('.rating-count,.box4-count').replace(/\D/g,''))
    const seller = link?.getAttribute('aria-label')?.split(' — ').pop() || (data.id===58?'Клякса':'Kaspi.kz')
    const term = Number(text('.product-payment').split('×')[1]) || 0
    const rating = text('.rating-val,.box4-score')
    items.set(data.id,{...data,name,price,image,seller,count,term,rating,status:text('.product-status'),
      url:data.url || link.href,photos:data.photos?.length?data.photos:[image]})
  }
  const paths = {
    back:'M15 3 6 12l9 9', close:'M5 5l14 14M19 5 5 19',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
    heart:'M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z',
    share:'M8 9H6Q3 9 3 12V19Q3 22 6 22H18Q21 22 21 19V12Q21 9 18 9H16M12 15V1M7 6l5-5 5 5',
    shop:'M4 11v10h16V11M2 8l3-5h14l3 5q0 6-7 3-3 3-6 0-7 3-7-3ZM9 11l1-8m5 8-1-8M10 21v-6h4v6',
    cart:'M1 3h3l4 13h11l3-10H5M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
    orders:'M6 2h12q3 0 3 3v14q0 3-3 3H6q-3 0-3-3V5q0-3 3-3ZM8 7h8M8 12h8M8 17h5',
    copy:'M9 5V3H21V16H18M4 8H15V21H4Z',down:'M5 9l7 7 7-7',
    truck:'M2 17V5h12v12H8M14 9h5l3 4v4h-2M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0M20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    expand:'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6'
  }
  const icon = (key,fill=false) => `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="${fill?'currentColor':'none'}" aria-hidden="true"><path d="${paths[key]}"/></svg>`
  const btn = (action,body,cls='',label='') => `<button data-do="${action}" class="${cls}" ${label?'aria-label="'+esc(label)+'"':''}>${body}</button>`
  const external = (url,label,cls='link') => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${label}</a>`
  const heart = id => btn('fav:'+id,icon('heart',fav.has(id)),'heart'+(fav.has(id)?' red':''),fav.has(id)?'Убрать из избранного':'В избранное')
  const stars = p => p.rating?`<b>${p.rating} <span class="red">★</span></b> <small>(${p.count})</small>`:'<small>Нет оценок</small>'
  const installment = p => p.term?`<mark>${fmt(Math.round(p.price/p.term))}</mark> × ${p.term}`:''
  const img = (url,alt='',lazy=true) => `<img ${lazy?'loading="lazy"':''} src="${esc(url)}" alt="${esc(alt)}" decoding="async">`
  const all = [...items.values()]
  const labels = ['Обзор','Продавцы','О товаре','Оценки и отзывы','Вас могут заинтересовать']
  const menu = [['shop','Магазин'],['heart','Избранное'],['cart','Корзина'],['orders','Мои заказы'],['helper','Kasper']]
  function card(p) {
    return `<article>${btn('item:'+p.id,img(p.image,p.name)+'<strong>'+fmt(p.price)+'</strong><span class="name">'+esc(p.name)+'</span><span>'+stars(p)+'</span>','mini')}${heart(p.id)}</article>`
  }
  function rail(title,products,id='') {
    return products.length?`<section id="${id}"><h2>${title}</h2><div class="rail">${products.map(card).join('')}</div></section>`:''
  }
  function gallery(photos,p) {
    return `<div class="gallery">${photos.map((url,i)=>btn('zoom:'+i,img(url,p.name,i>0),'slide','Увеличить фото '+(i+1))).join('')}</div>
      <div class="pager">${photos.length>1?photos.map((_,i)=>btn('slide:'+i,'',i===0?'selected':'','Фото '+(i+1))).join(''):''}</div>`
  }
  function specs(p) {
    const code = p.sku?`<dl><dt>Код товара</dt><dd>${p.sku} ${btn('copy',icon('copy'),'tiny','Скопировать код')}</dd></dl>`:''
    return code+p.specs.map(([heading,rows])=>`<h3>${esc(heading)}</h3><dl>${rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')}</dl>`).join('')
  }
  function feedback(p) {
    if (!p.feedback) return ''
    return '<h3>Отзывы покупателей</h3><small>В пересказе по материалам '+esc(p.seller)+'</small>'+
      p.feedback.map((entry,i)=>{
        const key=p.id+'-'+i
        const photos=entry.photos.map((url,j)=>btn('review:'+i+':'+j,img(url),'','Фото к отзыву '+(j+1))).join('')
        return `<hr><div class="row"><span>Покупатель</span><span class="red" aria-label="${entry.stars} из 5">${'★'.repeat(entry.stars)}${'☆'.repeat(5-entry.stars)}</span></div>
          <div class="row">${external(p.reviews,esc(p.seller)+' ↗')}<small>${entry.date}</small></div>
          <p>${esc(entry.note)}</p>${photos?'<div class="media">'+photos+'</div>':''}
          <div class="help"><small>Отзыв полезен?</small>${btn('help:'+key,helpful.has(key)?'✓ Да':'Да','step')}</div>`
      }).join('')
  }
  function reviews(p) {
    const max = Math.max(...(p.stars||[1]),1)
    return `<section id="s3"><h2>Оценки и отзывы</h2>
      <div class="row"><div class="score">${score(p)}</div>
      ${p.stars?'<div class="hist">'+[5,4,3,2,1].map(n=>`<div>${n} <span class="red">★</span><meter value="${p.stars[n-1]}" max="${max}"></meter> ${p.stars[n-1]}</div>`).join('')+'</div>':''}</div>
      ${p.media?.length?'<div class="media">'+p.media.map((src,i)=>btn('photo:'+i,img(src),'','Фото покупателя '+(i+1))).join('')+'</div>':''}
      ${feedback(p)}
      <hr>${external(p.reviews||p.url,p.reviews?'Все отзывы на сайте продавца ↗':'Страница товара на '+esc(p.seller)+' ↗')}</section>`
  }
  function score(p) {
    return p.rating?`<div><span class="red">★</span> <b>${p.rating}</b><sub>/5</sub></div><small>Всего оценок · ${p.count}</small>`:'<small>Оценка не указана</small>'
  }
  function details(p) {
    const related=all.filter(x=>x.category===p.category && x.id!==p.id)
    const suggestions={Часы:'Смартфоны',Аксессуары:'Смартфоны',Компьютеры:'Мониторы',Периферия:'Компьютеры','Уход за волосами':'Аксессуары',Игры:'Телевизоры',Мониторы:'Периферия'}
    if(related.length<4) related.push(...all.filter(x=>x.category===suggestions[p.category]).slice(0,4))
    const past=recent.filter(id=>id!==p.id && items.has(id)).map(id=>items.get(id))
    const market=p.id>=57
    return `<section id="s0" class="main">${gallery(p.photos,p)}
      <div class="overview"><div class="row"><b class="price">${fmt(p.price)}</b>${heart(p.id)}${btn('share',icon('share'),'','Поделиться')}</div>
      ${p.term?'<div class="pay" title="Примерный расчёт без комиссий">В рассрочку  '+installment(p)+'</div>':''}
      <h1>${esc(p.name)}</h1></div></section>
      <section class="rating">${btn('jump:3','<div class="score">Рейтинг товара'+score(p)+'</div><div class="thumbs">'+(p.media||[]).slice(0,4).map(src=>img(src)).join('')+'</div>','row')}</section>
      <section id="s1"><h2>Продавцы</h2><div class="row"><div>${esc(p.seller)}<small>${market?'Площадка':esc(p.status||'Магазин')}</small></div>${external(p.url,market?'Предложения':'Выбрать','blue compact')}</div>
      <div class="row offer"><b>${fmt(p.price)}</b><span>${installment(p)}</span></div>
      <div class="delivery">${icon('truck')} Доставка и наличие — на сайте ${esc(p.seller)}</div>
      <small>Цена из каталога. ${p.term?'Платёж рассчитан без комиссий.':''}</small></section>
      <section id="s2"><div class="segments">${btn('desc','Описание','selected')}${btn('spec','Характеристики')}</div>
      <div class="description"><p>${esc(p.description)}</p>${btn('spec','Все характеристики '+icon('down'),'link')}</div>
      <div class="spec" hidden>${specs(p)}</div></section>
      ${reviews(p)}${rail(labels[4],related,'s4')}${rail('Вы недавно смотрели',past)}`
  }
  function actions(p) {
    return `<div class="actions">${btn('buy','Купить сейчас','green')}${btn(cart[p.id]?'cart':'add:'+p.id,cart[p.id]?'В корзине':'В корзину','blue')}</div>`
  }
  function basket() {
    const goods=all.filter(x=>cart[x.id]>0)
    return `<section><h2>Корзина</h2>${goods.length?goods.map(p=>`<div class="basket">${btn('item:'+p.id,img(p.image,p.name))}<div>${btn('item:'+p.id,esc(p.name))}
      <strong>${fmt(p.price*cart[p.id])}</strong><div class="row">${btn('minus:'+p.id,'−','step','Уменьшить количество')}${cart[p.id]}${btn('add:'+p.id,'+','step','Увеличить количество')}${external(p.url,'К продавцу ↗')}</div></div></div>`).join('')+
      '<div class="row"><b>Итого</b><b>'+fmt(goods.reduce((s,p)=>s+p.price*cart[p.id],0))+'</b></div><p>Оформление у каждого продавца отдельно.</p>':'<p>В корзине пока нет товаров</p>'}</section>`
  }
  function grid(goods) {
    return goods.length?'<div class="grid">'+goods.map(card).join('')+'</div>':'<p>Товаров нет</p>'
  }
  function contents(p,mode) {
    if(p) return details(p)
    switch(mode) {
      case 'cart':return basket()
      case 'heart':return '<section><h2>Избранное</h2>'+grid(all.filter(x=>fav.has(x.id)))+'</section>'
      case 'orders':return '<section><h2>Мои заказы</h2><p>Заказы оформляются у продавцов. Проверить доставку можно в личном кабинете магазина.</p>'+[...new Set(all.map(x=>new URL(x.url).origin))].map(url=>external(url,new URL(url).hostname+' ↗','store')).join('')+'</section>'
      case 'helper':return '<section><h2>Kasper</h2><p>Что хотите подобрать?</p><div class="topics">'+[...new Set(all.map(x=>x.category))].map(k=>btn('category:'+k,k)).join('')+'</div></section>'
      default:return '<section><h2>Магазин</h2><div class="results">'+grid(all)+'</div></section>'
    }
  }
  let mode='', product, stack=[], initialHash='', toastTimer, pushed=false
  const searchResults = term => {
    const words=term.toLowerCase().trim().split(/\s+/)
    $('.results').innerHTML=grid(all.filter(p=>{
      const full=[p.name,p.sku,p.category,p.seller].join(' ').toLowerCase()
      return words.every(word=>full.includes(word))
    }))
  }
  function changeHash(hash) {
    try { history.replaceState(history.state,'',location.pathname+location.search+hash) } catch {}
  }
  function nav(){
    return menu.map(([k,label])=>btn(k,(k==='helper'?'<i class="cube">••</i>':icon(k))+label+
      (k==='cart'&&Object.keys(cart).length?'<em>'+Object.values(cart).reduce((a,b)=>a+b,0)+'</em>':''),
      mode===k || (product&&k==='shop')?'red':'')).join('')
  }
  function show(next,remember=true,position=0,query='') {
    if(dialog.open && remember) stack.push([mode,false,$('main').scrollTop,$('input').value])
    if(!dialog.open) {
      initialHash=location.hash.startsWith('#product-')?'':location.hash
      if(!location.hash.startsWith('#product-')) {
        try {
          history.pushState({shop:true},'',location.href)
          pushed=true
        } catch {}
      }
    }
    mode=next
    product=items.get(next)
    changeHash(product?'#product-'+product.id:initialHash)
    if(product){
      recent=[product.id,...recent.filter(id=>id!==product.id)].slice(0,24)
      save('recent',recent)
    }
    page.innerHTML=`<header>${btn('back',icon('back'),'','Назад')}<label>${icon('search')}<input type="search" placeholder="Поиск товара" aria-label="Поиск товара" autocomplete="off" value="${esc(query)}"></label>${btn('close',icon('close'),'close','Закрыть')}</header>
      ${product?'<div class="tabs">'+labels.map((label,i)=>btn('jump:'+i,label)).join('')+'</div>':''}
      <main>${contents(product,mode)}</main><footer>${product?actions(product):''}<nav>${nav()}</nav></footer>
      <output role="status"></output><dialog class="light"></dialog>`
    if(!dialog.open) dialog.showModal()
    const main=$('main')
    if(query && mode==='shop') searchResults(query)
    if(product){
      const gallery=$('.gallery')
      gallery.onscroll=()=>{
        const i=Math.round(gallery.scrollLeft/gallery.clientWidth)
        view.querySelectorAll('.pager button').forEach((b,k)=>b.classList.toggle('selected',k===i))
      }
      const tabs=$('.tabs')
      let current=-1
      main.onscroll=()=>{
        const y=main.scrollTop
        tabs.classList.toggle('visible',y>48)
        let i=0
        for(let k=1;k<labels.length;k++) if($('#s'+k)?.offsetTop<=y+68)i=k
        if(main.scrollHeight-main.clientHeight-y<2)i=4
        if(current!==i){
          current=i
          Array.from(tabs.children).forEach((b,k)=>b.classList.toggle('selected',k===i))
          const active=tabs.children[i]
          tabs.scrollLeft= i<3 ? 0 : active.offsetLeft-tabs.clientWidth/2+active.offsetWidth/2
        }
      }
      main.onscroll()
    }
    main.scrollTop=position
  }
  function close(fromHistory=false){
    stack=[]
    dialog.close()
    if(!fromHistory){
      if(pushed) history.back()
      else changeHash(initialHash)
    }
    pushed=false
    page.replaceChildren()
    mode=''
    product=null
  }
  function back(){
    if(stack.length) show(...stack.pop())
    else close()
  }
  const behavior=matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'
  function jump(i){
    $('main').scrollTo({top:i==0?0:$('#s'+i).offsetTop-45,behavior})
  }
  function notify(message){
    clearTimeout(toastTimer)
    const output=$('output')
    output.textContent=message
    toastTimer=setTimeout(()=>output.textContent='',2200)
  }
  async function share(text,canShare){
    try{
      if(canShare && navigator.share) await navigator.share({title:product.name,url:text})
      else {await navigator.clipboard.writeText(text);notify('Скопировано')}
    }catch(e){if(e.name!=='AbortError') window.prompt('Скопируйте',text)}
  }
  function zoom(images,index){
    const light=$('.light')
    light.innerHTML=btn('dismiss',icon('close'),'','Закрыть фото')+'<div class="full">'+images.map((src,i)=>btn('scale',img(src,'Фото '+(i+1),false),'','Изменить масштаб')).join('')+'</div>'
    light.showModal()
    $('.full').scrollLeft=index*$('.full').clientWidth
  }
  function updateCart(id,delta) {
    cart[id]=(cart[id]||0)+delta
    if(cart[id]<=0) delete cart[id]
    save('basket',cart)
    if(mode==='cart') show(mode,false,$('main').scrollTop)
    else {
      $('.actions').outerHTML=actions(product)
      $('nav').innerHTML=nav()
      notify('Товар добавлен в корзину')
    }
  }
  view.addEventListener('click',event=>{
    const b=event.target.closest('button[data-do]')
    if(!b)return
    const [action,arg,sub]=b.dataset.do.split(':')
    const id=Number(arg)
    switch(action){
      case 'item':show(id);break
      case 'close':close();break
      case 'back':back();break
      case 'shop':case 'cart':case 'orders':case 'heart':case 'helper':
        if(mode!==action)show(action)
        else $('main').scrollTop=0
        break
      case 'category':show('shop',true,0,arg);break
      case 'jump':jump(id);break
      case 'share':share(location.href,true);break
      case 'copy':share(String(product.sku),false);break
      case 'zoom':zoom(product.photos,id);break
      case 'photo':zoom(product.media,id);break
      case 'review':zoom(product.feedback[id].photos,Number(sub));break
      case 'help':
        if(helpful.has(arg))helpful.delete(arg);else helpful.add(arg)
        save('helpful',[...helpful])
        b.textContent=helpful.has(arg)?'✓ Да':'Да'
        break
      case 'scale':b.classList.toggle('large');break
      case 'dismiss':$('.light').close();break
      case 'slide':$('.gallery').scrollTo({left:id*$('.gallery').clientWidth,behavior});break
      case 'desc':case 'spec':
        $('.description').hidden=action==='spec'
        $('.spec').hidden=action==='desc'
        for(const tab of view.querySelectorAll('.segments button')) tab.classList.toggle('selected',tab.dataset.do===action)
        jump(2)
        break
      case 'fav':
        if(fav.has(id))fav.delete(id);else fav.add(id)
        save('favorites',[...fav])
        if(mode==='heart') show(mode,false,$('main').scrollTop)
        else for(const el of view.querySelectorAll('[data-do="fav:'+id+'"]'))el.outerHTML=heart(id)
        break
      case 'add':updateCart(id,1);break
      case 'minus':updateCart(id,-1);break
      case 'buy':
        $('.light').innerHTML='<div class="checkout"><h2>'+esc(product.seller)+'</h2><p>'+esc(product.name)+'</p><strong>'+fmt(product.price)+'</strong><p>Проверьте наличие, цену и условия доставки у продавца. Оплата на этой странице не производится.</p>'+external(product.url,'Перейти на сайт ↗','blue')+btn('dismiss','Отмена','link')+'</div>'
        $('.light').showModal()
        break
    }
  })
  view.addEventListener('focusin',e=>{
    if(e.target.matches('input') && mode!=='shop'){
      show('shop')
      $('input').focus()
    }
  })
  view.addEventListener('input',e=>{
    if(e.target.matches('input') && mode==='shop'){
      searchResults(e.target.value)
      $('main').scrollTop=0
    }
  })
  view.addEventListener('keydown',e=>{
    if(e.key==='Enter' && e.target.matches('input')) e.target.blur()
  })
  view.addEventListener('error',e=>{
    const pic=e.target
    if(pic.tagName!=='IMG')return
    if(pic.closest('.slide') && !pic.dataset.fallback){
      pic.dataset.fallback='true'
      pic.src=product.image
    }else if(pic.closest('.media,.thumbs'))pic.hidden=true
    else pic.classList.add('missing')
  },true)
  dialog.addEventListener('cancel',e=>{if(e.target===dialog && !$('.light')?.open){e.preventDefault();back()}})
  for(const node of cards){
    const id=Number(node.dataset.item)
    const link=node.querySelector('.product-source')
    if(link){
      link.href='#product-'+id
      link.removeAttribute('target')
      link.removeAttribute('aria-label')
    }else{
      node.tabIndex=0
      node.setAttribute('role','button')
      node.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();show(id)}
      })
    }
    node.addEventListener('click',e=>{
      if(e.ctrlKey || e.metaKey || e.shiftKey)return
      e.preventDefault()
      show(id)
    })
  }
  document.querySelector('.header-cart-btn')?.addEventListener('click',()=>show('cart'))
  window.addEventListener('popstate',event=>{
    if(dialog.open)close(true)
    const id=Number(location.hash.match(/^#product-(\d+)$/)?.[1])
    if(items.has(id)){
      pushed=!!event.state?.shop
      show(id)
    }
  })
  const linked=Number(location.hash.match(/^#product-(\d+)$/)?.[1])
  if(items.has(linked))show(linked)
})()
