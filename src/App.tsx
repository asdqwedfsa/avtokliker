import { useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, Navigate, Outlet, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addCar, buyUpgrade, click, deleteCar, importCars, toggleFavorite, updateCar, type AppDispatch, type RootState } from './store'
import { categories } from './data'
import type { Car, CarCategory, CarStatus } from './types'

const fmt = new Intl.NumberFormat('ru-RU')
const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
const upgrades = [
  { id: 'turbo', title: 'Турбонаддув', description: 'Больше мощности с каждым нажатием.', icon: '⌁', baseCost: 180, power: 1 },
  { id: 'nitro', title: 'Закись азота', description: 'Дополнительный импульс для гаража.', icon: 'ϟ', baseCost: 650, power: 5 },
  { id: 'pitcrew', title: 'Команда механиков', description: 'Профессионалы ускоряют твой прогресс.', icon: '⚒', baseCost: 2400, power: 18 },
]

function useGame() {
  const game = useSelector((state: RootState) => state.game)
  const dispatch = useDispatch<AppDispatch>()
  return { game, dispatch }
}

function Shell() {
  const { game } = useGame()
  const fileRef = useRef<HTMLInputElement>(null)
  const dispatch = useDispatch<AppDispatch>()
  const [notice, setNotice] = useState('')
  const nav = [
    { to: '/', label: 'Обзор', icon: '▦', end: true },
    { to: '/garage', label: 'Гараж', icon: '▤' },
    { to: '/tuning', label: 'Тюнинг', icon: '⌁' },
    { to: '/statistics', label: 'Статистика', icon: '▥' },
    { to: '/achievements', label: 'Достижения', icon: '♧' },
  ]
  const download = () => {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), cars: game.cars }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'autoclicker-garage.json'; anchor.click(); URL.revokeObjectURL(url)
  }
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const data: unknown = JSON.parse(await file.text())
      const cars = Array.isArray(data) ? data : (data as { cars?: unknown } | null)?.cars
      if (!Array.isArray(cars) || cars.some((car: Partial<Car>) => !car || typeof car.id !== 'string' || typeof car.title !== 'string' || typeof car.price !== 'number')) throw new Error('В файле нет списка автомобилей нужного формата.')
      dispatch(importCars(cars as Car[])); setNotice(`Импортировано автомобилей: ${cars.length}`)
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Не удалось прочитать файл.') }
    event.target.value = ''
    window.setTimeout(() => setNotice(''), 3500)
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <Link to="/" className="brand"><span className="brand-mark">A</span><span>АВТО<span className="brand-accent">КЛИКЕР</span></span></Link>
      <div className="profile"><div className="avatar">ДК</div><div><strong>Гонщик</strong><small>Коллекционер · ур. {Math.max(1, Math.floor(game.totalClicks / 25) + 1)}</small></div></div>
      <div className="nav-caption">ИГРОВОЕ МЕНЮ</div>
      <nav className="side-nav">{nav.map(item => <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><span className="nav-icon">{item.icon}</span>{item.label}{item.to === '/garage' && <b className="nav-count">{game.cars.length}</b>}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="season-card"><span className="season-icon">🏆</span><b>Гонка за рекордом</b><p>Сделай ещё {Math.max(0, 100 - game.totalClicks % 100)} кликов до следующего уровня.</p><div className="progress"><i style={{ width: `${game.totalClicks % 100}%` }} /></div><small>Уровень {Math.max(1, Math.floor(game.totalClicks / 25) + 1)} <span>{game.totalClicks % 100} / 100 XP</span></small></div><div className="student-note">УЧЕБНЫЙ ПРОЕКТ<br/>1 веб 42</div></div>
    </aside>
    <main className="main-content"><header className="topbar"><div className="breadcrumb">АВТОКЛИКЕР <span>/</span> <b>ТВОЙ ГАРАЖ</b></div><div className="top-actions"><button className="utility-btn" onClick={download} title="Скачать коллекцию в JSON">Экспорт</button><button className="utility-btn" onClick={() => fileRef.current?.click()} title="Загрузить коллекцию из JSON">Импорт</button><input ref={fileRef} hidden type="file" accept="application/json,.json" onChange={upload}/><div className="wallet"><span>◈</span><b>{fmt.format(game.credits)}</b><small>CR</small></div></div></header>{notice && <div role="status" className="notice">{notice}</div>}<div className="page-wrap"><Outlet/><footer><span>АВТОКЛИКЕР</span><i>·</i> ДЕМО-ВЕРСИЯ 1.0 <span className="footer-right">Кучеренко Дмитрий · Ларионов Владислав</span></footer></div></main>
  </div>
}

function Eyebrow({ children }: { children: ReactNode }) { return <div className="eyebrow"><i/>{children}</div> }
function Stat({ icon, label, value, suffix, note }: { icon: string; label: string; value: string; suffix?: string; note: string }) { return <div className="stat-card"><span className="stat-icon">{icon}</span><small>{label}</small><b>{value}<i>{suffix}</i></b><span className="stat-note">{note}</span></div> }
function CarArt({ car, large = false }: { car: Car; large?: boolean }) { return <div className={`car-art art-${car.color} ${large ? 'large-art' : ''}`}><span className="art-glow"/><span className="vehicle" aria-hidden>{car.emoji}</span><span className="art-ground"/><span className="art-sparks"/></div> }
function CarCard({ car }: { car: Car }) {
  const dispatch = useDispatch<AppDispatch>()
  return <article className="car-card"><div className="card-art-wrap"><CarArt car={car}/><span className="car-category">{car.category}</span><button aria-label={car.isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'} className={`favorite ${car.isFavorite ? 'hearted' : ''}`} onClick={() => dispatch(toggleFavorite(car.id))}>{car.isFavorite ? '♥' : '♡'}</button></div><div className="car-info"><div className="car-title-row"><span className={`status-dot ${car.status === 'В пути' ? 'moving' : car.status === 'На продаже' ? 'sale' : ''}`}/><span className="car-status">{car.status}</span></div><h3><Link to={`/garage/${car.id}`}>{car.title}</Link></h3><div className="car-meta"><span>◈ {fmt.format(car.price)} CR</span><span>ϟ {car.clickPower} / клик</span></div></div></article>
}

function Dashboard() {
  const { game, dispatch } = useGame()
  const totalValue = game.cars.reduce((sum, car) => sum + car.price, 0)
  const [pop, setPop] = useState(false)
  const doClick = () => { dispatch(click()); setPop(true); window.setTimeout(() => setPop(false), 350) }
  return <>
    <section className="welcome-row"><div className="welcome-copy"><Eyebrow>ГАРАЖ ОТКРЫТ <span>·</span> СЕЗОН 01</Eyebrow><h1>Твоя коллекция,<br/><em>твои правила.</em></h1><p className="intro">Нажимай, зарабатывай кредиты и собирай автомобили мечты. Твой гараж начинается с одного клика.</p><div className="welcome-actions"><button className="primary-btn" onClick={doClick}>＋　Кликнуть и заработать</button><Link className="text-link" to="/garage">Перейти в гараж</Link></div><div className="click-reward">За клик: <b>+{game.clickPower} CR</b><span>·</span> Всего кликов: <b>{fmt.format(game.totalClicks)}</b></div></div><div className={`hero-car ${pop ? 'clicked' : ''}`}><div className="hero-glow"/><div className="hero-lines"/><div className="hero-label">ЛИЧНАЯ КОЛЛЕКЦИЯ</div><div className="hero-car-emoji">🏎️</div><div className="hero-model"><span>01 / ВЫБОР РЕДАКЦИИ</span><b>911 <i>TURBO S</i></b><small>PORSCHE · СКОРОСТЬ И СТИЛЬ</small></div><div className="click-hint">НАЖМИ НА КНОПКУ, ЧТОБЫ ЗАРАБОТАТЬ</div></div></section>
    <section className="stats-grid"><Stat icon="▤" label="АВТОМОБИЛИ" value={String(game.cars.length)} suffix=" шт." note="в твоей коллекции"/><Stat icon="◈" label="СТОИМОСТЬ ГАРАЖА" value={fmt.format(totalValue)} suffix=" CR" note="общая стоимость авто"/><Stat icon="ϟ" label="КЛИКОВ ВСЕГО" value={fmt.format(game.totalClicks)} suffix=" кликов" note={`+${game.clickPower} CR за нажатие`}/><Stat icon="♥" label="ИЗБРАННОЕ" value={String(game.cars.filter(car => car.isFavorite).length)} suffix=" авто" note="твои любимчики"/></section>
    <section className="garage-section"><div className="section-heading"><div><Eyebrow>ТВОЯ КОЛЛЕКЦИЯ</Eyebrow><h2>Последние в гараже</h2></div><Link className="view-all" to="/garage">Весь гараж</Link></div><div className="car-grid">{game.cars.slice(0, 4).map(car => <CarCard key={car.id} car={car}/>)}</div></section>
    <section className="recent-strip"><div><Eyebrow>ПОСЛЕДНИЕ ДЕЙСТВИЯ</Eyebrow><h2>История гаража</h2></div>{game.history.length ? <div className="activity-list">{game.history.slice(0, 3).map(event => <div className="activity" key={event.id}><span className="activity-mark">{event.value > 0 ? '＋' : '•'}</span><b>{event.title}</b><span>{event.detail}</span><time>{new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit'}).format(new Date(event.time))}</time></div>)}</div> : <p className="muted">Твои действия появятся здесь. Сделай первый клик.</p>}</section>
  </>
}

function Garage() {
  const { game } = useGame()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Все категории')
  const [status, setStatus] = useState('Любой статус')
  const [sort, setSort] = useState('Сначала новые')
  const shown = useMemo(() => {
    const items = game.cars.filter(car => car.title.toLowerCase().includes(query.toLowerCase()) && (category === 'Все категории' || car.category === category) && (status === 'Любой статус' || car.status === status))
    return items.sort((a,b) => sort === 'По цене' ? b.price - a.price : sort === 'По названию' ? a.title.localeCompare(b.title,'ru') : b.acquiredAt.localeCompare(a.acquiredAt))
  }, [game.cars, query, category, status, sort])
  return <section className="page-section"><div className="page-heading"><div><Eyebrow>КОЛЛЕКЦИЯ</Eyebrow><h1>Мой гараж</h1><p>Все автомобили, которые ты собрал в игре.</p></div><Link className="primary-btn link-button" to="/garage/new">＋　Добавить автомобиль</Link></div><div className="garage-toolbar"><label className="search-box"><span>⌕</span><input aria-label="Поиск автомобиля" placeholder="Найти автомобиль..." value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Фильтр по категории" value={category} onChange={e=>setCategory(e.target.value)}><option>Все категории</option>{categories.map(cat=><option key={cat}>{cat}</option>)}</select><select aria-label="Фильтр по статусу" value={status} onChange={e=>setStatus(e.target.value)}><option>Любой статус</option>{(['В гараже','На продаже','В пути'] as CarStatus[]).map(item=><option key={item}>{item}</option>)}</select><select aria-label="Сортировка" value={sort} onChange={e=>setSort(e.target.value)}><option>Сначала новые</option><option>По цене</option><option>По названию</option></select></div><div className="result-line">Показано <b>{shown.length}</b> из <b>{game.cars.length}</b> автомобилей</div>{shown.length ? <div className="car-grid garage-grid">{shown.map(car=><CarCard key={car.id} car={car}/>)}</div> : <div className="empty-state"><span>⌕</span><h2>{game.cars.length ? 'Ничего не найдено' : 'Гараж пока пуст'}</h2><p>{game.cars.length ? 'Попробуй изменить поиск или фильтры.' : 'Добавь первую машину в свою коллекцию.'}</p>{!game.cars.length && <Link className="primary-btn link-button" to="/garage/new">Добавить автомобиль</Link>}</div>}</section>
}

function CarDetail() {
  const { carId } = useParams()
  const { game, dispatch } = useGame()
  const navigate = useNavigate()
  const car = game.cars.find(item => item.id === carId)
  if (!car) return <div className="empty-state"><h2>Автомобиль не найден</h2><Link to="/garage">Вернуться в гараж</Link></div>
  const remove = () => { if (window.confirm(`Удалить «${car.title}» из гаража?`)) { dispatch(deleteCar(car.id)); navigate('/garage') } }
  return <section className="page-section"><Link className="back-link" to="/garage">Назад в гараж</Link><div className="detail-layout"><CarArt car={car} large/><div className="detail-copy"><Eyebrow>{car.category.toUpperCase()} <span>·</span> {car.status.toUpperCase()}</Eyebrow><h1>{car.title}</h1><p>{car.description}</p><div className="detail-stats"><div><small>СТОИМОСТЬ</small><b>{fmt.format(car.price)} CR</b></div><div><small>ДОХОД ЗА КЛИК</small><b>{car.clickPower} CR</b></div><div><small>ДОБАВЛЕНА</small><b>{dateFmt.format(new Date(`${car.acquiredAt}T12:00:00`))}</b></div></div><div className="detail-actions"><Link className="primary-btn link-button" to={`/garage/${car.id}/edit`}>Редактировать</Link><button className="secondary-btn" onClick={()=>dispatch(toggleFavorite(car.id))}>{car.isFavorite ? '♥ В избранном' : '♡ В избранное'}</button><button className="danger-btn" onClick={remove}>Удалить</button></div></div></div></section>
}

function CarForm() {
  const { carId } = useParams()
  const { game, dispatch } = useGame()
  const navigate = useNavigate()
  const existing = game.cars.find(car => car.id === carId)
  const editing = Boolean(carId)
  const [form, setForm] = useState<Omit<Car,'id'>>(() => existing ? (({id: _id, ...rest})=>rest)(existing) : { title:'',description:'',category:'Спорткар',status:'В гараже',price:1000,acquiredAt:new Date().toISOString().slice(0,10),isFavorite:false,clickPower:1,emoji:'🏎️',color:'lime' })
  const [error,setError]=useState('')
  if (editing && !existing) return <Navigate to="/garage" replace/>
  const change = (key: keyof Omit<Car,'id'>, value: string | number | boolean) => setForm(current=>({...current,[key]:value}))
  const submit=(event:FormEvent)=>{event.preventDefault(); if(form.title.trim().length<2){setError('Введите название автомобиля (не менее 2 символов).');return} if(form.price<0||form.clickPower<0){setError('Числовые значения не могут быть отрицательными.');return} if(editing&&existing) dispatch(updateCar({...form,id:existing.id})); else dispatch(addCar({...form,title:form.title.trim()})); navigate('/garage')}
  return <section className="page-section form-section"><Link className="back-link" to="/garage">Отмена</Link><div className="page-heading"><div><Eyebrow>КОЛЛЕКЦИЯ</Eyebrow><h1>{editing?'Редактировать автомобиль':'Новая машина'}</h1><p>Заполни характеристики автомобиля.</p></div></div><form className="car-form" onSubmit={submit}><label>Название автомобиля<input required minLength={2} maxLength={70} value={form.title} onChange={e=>change('title',e.target.value)} placeholder="Например, Porsche 911 Turbo S"/></label><label className="full-field">Описание<textarea rows={4} maxLength={300} value={form.description} onChange={e=>change('description',e.target.value)} placeholder="Коротко расскажи об автомобиле"/></label><label>Категория<select value={form.category} onChange={e=>change('category',e.target.value as CarCategory)}>{categories.map(cat=><option key={cat}>{cat}</option>)}</select></label><label>Статус<select value={form.status} onChange={e=>change('status',e.target.value as CarStatus)}>{(['В гараже','На продаже','В пути'] as CarStatus[]).map(item=><option key={item}>{item}</option>)}</select></label><label>Стоимость, CR<input type="number" min="0" value={form.price} onChange={e=>change('price',Number(e.target.value))}/></label><label>Доход за клик<input type="number" min="0" value={form.clickPower} onChange={e=>change('clickPower',Number(e.target.value))}/></label><label>Дата добавления<input type="date" value={form.acquiredAt} onChange={e=>change('acquiredAt',e.target.value)}/></label><label>Иконка<select value={form.emoji} onChange={e=>change('emoji',e.target.value)}>{['🏎️','🚗','🚙','🚘','🏁'].map(icon=><option key={icon}>{icon}</option>)}</select></label><label className="check-field"><input type="checkbox" checked={form.isFavorite} onChange={e=>change('isFavorite',e.target.checked)}/> Добавить в избранное</label>{error&&<div className="form-error full-field" role="alert">{error}</div>}<div className="form-actions full-field"><button type="submit" className="primary-btn">{editing?'Сохранить изменения':'Добавить в гараж'}</button><Link className="secondary-btn link-button" to="/garage">Отмена</Link></div></form></section>
}

function Tuning() {
  const { game, dispatch } = useGame()
  return <section className="page-section"><div className="page-heading"><div><Eyebrow>МАСТЕРСКАЯ</Eyebrow><h1>Тюнинг и улучшения</h1><p>Вкладывай кредиты в скорость прогресса. Каждое улучшение усиливает твой клик.</p></div><div className="power-pill">ϟ　{game.clickPower} CR за клик</div></div><div className="tuning-hero"><div className="tuning-icon">⌁</div><div><Eyebrow>ТЕКУЩАЯ МОЩНОСТЬ</Eyebrow><b>{game.clickPower} <small>CR / клик</small></b><p>Сделано кликов: {fmt.format(game.totalClicks)}</p></div><button className="primary-btn" onClick={()=>dispatch(click())}>Получить {game.clickPower} CR</button></div><div className="upgrade-grid">{upgrades.map(item=>{const level=game.upgrades[item.id]??0;const cost=Math.round(item.baseCost*Math.pow(1.65,level));return <article className="upgrade-card" key={item.id}><div className="upgrade-head"><span>{item.icon}</span><span className="level">УРОВЕНЬ {level}</span></div><h2>{item.title}</h2><p>{item.description}</p><div className="upgrade-effect">Доход за клик <b>+{item.power} CR</b></div><button className="primary-btn upgrade-buy" disabled={game.credits<cost} onClick={()=>dispatch(buyUpgrade({id:item.id,title:item.title,cost,power:item.power}))}>◈　{fmt.format(cost)} CR <span>{game.credits<cost?'Недостаточно кредитов':'Улучшить'}</span></button></article>})}</div><div className="info-panel"><b>Как работает тюнинг</b><p>Уровни улучшений сохраняются автоматически в этом браузере. Следующая покупка каждого типа становится дороже, поэтому выбирай стратегию развития.</p></div></section>
}

function Statistics() {
  const { game } = useGame()
  const value=game.cars.reduce((sum,car)=>sum+car.price,0)
  const group=categories.map(category=>({category,count:game.cars.filter(car=>car.category===category).length,value:game.cars.filter(car=>car.category===category).reduce((sum,car)=>sum+car.price,0)}))
  const max=Math.max(1,...group.map(item=>item.count))
  const recent=game.history.slice(0,8).reverse()
  const maxClick=Math.max(1,...recent.map(item=>Math.abs(item.value)))
  return <section className="page-section"><div className="page-heading"><div><Eyebrow>АНАЛИТИКА</Eyebrow><h1>Статистика гаража</h1><p>Сводка твоей коллекции и действий в игре.</p></div></div><div className="stats-grid stats-page-grid"><Stat icon="▤" label="АВТОМОБИЛЕЙ" value={String(game.cars.length)} note="всего в коллекции"/><Stat icon="◈" label="СТОИМОСТЬ" value={fmt.format(value)} suffix=" CR" note="рыночная оценка гаража"/><Stat icon="ϟ" label="КЛИКОВ" value={fmt.format(game.totalClicks)} note="за всё время"/><Stat icon="⌁" label="МОЩНОСТЬ" value={String(game.clickPower)} suffix=" CR" note="за одно нажатие"/></div><div className="analytics-grid"><article className="panel"><div className="panel-heading"><div><Eyebrow>ПО КАТЕГОРИЯМ</Eyebrow><h2>Состав гаража</h2></div></div>{group.map(item=><div className="category-row" key={item.category}><div><b>{item.category}</b><span>{item.count} авто · {fmt.format(item.value)} CR</span></div><div className="bar-track"><i style={{width:`${item.count/max*100}%`}}/></div></div>)}</article><article className="panel"><div className="panel-heading"><div><Eyebrow>АКТИВНОСТЬ</Eyebrow><h2>Последние действия</h2></div></div>{recent.length?<div className="activity-chart">{recent.map((item,index)=><div className="chart-column" key={item.id}><div className="chart-bar" style={{height:`${Math.max(10,Math.abs(item.value)/maxClick*100)}%`}}/><small>{index+1}</small></div>)}</div>:<div className="chart-empty">Сделай клик или обнови гараж, чтобы появилась история.</div>}<div className="chart-legend">Каждый столбец — игровое событие из истории</div></article></div></section>
}

function Achievements() {
  const { game } = useGame()
  const items=[{title:'Первый запуск',text:'Сделать первый клик',icon:'ϟ',done:game.totalClicks>=1,progress:Math.min(game.totalClicks,1),goal:1},{title:'На старте',text:'Сделать 25 кликов',icon:'🏁',done:game.totalClicks>=25,progress:Math.min(game.totalClicks,25),goal:25},{title:'Коллекционер',text:'Собрать 10 автомобилей',icon:'🚘',done:game.cars.length>=10,progress:Math.min(game.cars.length,10),goal:10},{title:'Полный гараж',text:'Собрать 20 автомобилей',icon:'🏎️',done:game.cars.length>=20,progress:Math.min(game.cars.length,20),goal:20},{title:'Любимчики',text:'Добавить 5 машин в избранное',icon:'♥',done:game.cars.filter(car=>car.isFavorite).length>=5,progress:Math.min(game.cars.filter(car=>car.isFavorite).length,5),goal:5},{title:'Первые улучшения',text:'Купить 3 улучшения',icon:'⌁',done:Object.values(game.upgrades).reduce((a,b)=>a+b,0)>=3,progress:Math.min(Object.values(game.upgrades).reduce((a,b)=>a+b,0),3),goal:3}]
  const complete=items.filter(item=>item.done).length
  return <section className="page-section"><div className="page-heading"><div><Eyebrow>ПРОГРЕСС ИГРОКА</Eyebrow><h1>Достижения</h1><p>Каждый клик приближает тебя к следующей награде.</p></div><div className="achievement-score">🏆　<b>{complete} / {items.length}</b><span>получено</span></div></div><div className="achievement-banner"><div><span>ТВОЙ УРОВЕНЬ</span><b>{Math.max(1,Math.floor(game.totalClicks/25)+1)}</b><p>Кликай, пополняй гараж и открывай новые этапы.</p></div><div className="level-progress"><div><span>Прогресс до уровня {Math.max(1,Math.floor(game.totalClicks/25)+2)}</span><b>{game.totalClicks%25} / 25 XP</b></div><div className="progress"><i style={{width:`${game.totalClicks%25/25*100}%`}}/></div></div></div><div className="achievement-grid">{items.map(item=><article className={`achievement-card ${item.done?'done':''}`} key={item.title}><div className="achievement-icon">{item.icon}</div><div className="achievement-copy"><h2>{item.title}</h2><p>{item.text}</p><div className="mini-progress"><i style={{width:`${item.progress/item.goal*100}%`}}/></div><small>{item.progress} / {item.goal}</small></div><span className="achievement-check">{item.done?'✓':'○'}</span></article>)}</div></section>
}

function NotFound() {
  return (
    <section className="page-section empty-state">
      <span>404</span>
      <h1>Страница не найдена</h1>
      <p>Похоже, такого маршрута в гараже нет.</p>
      <Link className="primary-btn link-button" to="/">Вернуться на главную</Link>
    </section>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/garage" element={<Garage />} />
        <Route path="/garage/new" element={<CarForm />} />
        <Route path="/garage/:carId/edit" element={<CarForm />} />
        <Route path="/garage/:carId" element={<CarDetail />} />
        <Route path="/tuning" element={<Tuning />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

