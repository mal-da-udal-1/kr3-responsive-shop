import {createContext, useContext, useState, useEffect} from 'react';
import {Link, NavLink} from 'react-router-dom';
import {cars} from './data';
import {today, rentalDays, money, totalPrice, discount, validateBooking} from './utils';
import {shiftDay, periodError} from './rentalRules';
import {createOrder, storageMessage, useRentals} from './rentalStore';
import {Icon, Photo, Intro, CarGrid} from './components';

const Shop = createContext();
function useSaved(key, fallback) {
  const name = 'avtoprokat-' + key;
  const [value,set] = useState(() => {
    try {return JSON.parse(localStorage.getItem(name)) ?? fallback}
    catch {return fallback}
  });
  useEffect(() => {
    try {localStorage.setItem(name,JSON.stringify(value))}
    catch {console.warn('Хранилище недоступно')}
  },[value,name]);
  return [value,set];
}

export function ShopProvider({children}) {
  const [favorites,saveFavorites] = useSaved('favorites',[]);
  const [cart,saveCart] = useSaved('cart',[]);
  const [name,setName] = useSaved('profile','');
  return <Shop.Provider value={{favorites,saveFavorites,cart,saveCart,name,setName}}>{children}</Shop.Provider>
}

export function Shortcut({to,icon,label}) {
  const {favorites,cart} = useContext(Shop);
  const count = icon==='heart'?favorites.length:icon==='cart'?cart.length:0;
  return <NavLink className="shortcut" aria-label={label} title={label} to={to}>
    <Icon name={icon} size={20}/>{count>0 && <small>{count}</small>}
  </NavLink>
}

export function Heart({car}) {
  const {favorites,saveFavorites} = useContext(Shop);
  const active = favorites.includes(car.id);
  const label = (active?'Убрать из избранного':'В избранное')+' — '+car.name;
  return <button className="shortcut heart" aria-pressed={active} title={label} aria-label={label}
    onClick={()=>saveFavorites(active?favorites.filter(id=>id!==car.id):[...favorites,car.id])}>
    <Icon name="heart" fill={active?'currentColor':'none'}/>
  </button>
}

export function Add({car,close}) {
  const {cart,saveCart} = useContext(Shop);
  if(cart.some(row=>row.car===car.id)) return <Link className="btn" onClick={close} to="/cart">В корзине <Icon name="check" size={17}/></Link>
  return <button className="btn" onClick={()=>saveCart([...cart,{car:car.id,start:today(),end:shiftDay(today(),1)}])}>
    В корзину <Icon name="cart" size={18}/></button>
}

function Empty({children}) {
  return <div className="service-panel empty"><p>{children}</p><Link className="btn" to="/catalog">Выбрать автомобиль</Link></div>
}

export function Favorites({onDetails}) {
  const {favorites} = useContext(Shop);
  return <><Intro title="Избранное" kicker="Мой гараж">Здесь собраны автомобили, которые вы отметили сердечком.</Intro>
    <div className="container spacer-bottom">{favorites.length?<CarGrid items={cars.filter(c=>favorites.includes(c.id))} onDetails={onDetails}/>:<Empty>Вы пока не добавили автомобили.</Empty>}</div></>
}

export function Profile(){
  const {name,setName,favorites,cart} = useContext(Shop);
  const [draft,setDraft] = useState(name);
  const [editing,edit] = useState(!name);
  return <section className="service-panel stack">
    {editing?<form className="profile-form" onSubmit={e=>{e.preventDefault();setName(draft.trim());edit(false)}}>
      <label className="field">Как к вам обращаться?<input className="form-control" value={draft} maxLength={40} onChange={e=>setDraft(e.target.value)}/></label>
      <button className="btn" disabled={draft.trim().length<2}>Сохранить имя</button>
    </form>:<div className="split"><h2>Здравствуйте, {name}!</h2><button className="plain" onClick={()=>edit(true)}>Изменить имя</button></div>}
    <div className="catalog-tools"><Link to="/favorites">Избранное · {favorites.length}</Link><Link to="/cart">Корзина · {cart.length}</Link><Link to="/services/reviews">Мастер отзывов</Link></div>
    <small>Личный профиль этого браузера. Все его пользователи видят одни и те же бронирования.</small>
  </section>
}

export function Cart() {
  const {cart,saveCart,name} = useContext(Shop);
  const {records,error,loading} = useRentals();
  const [client,setClient] = useState(name);
  const [phone,setPhone] = useState('');
  const [message,setMessage] = useState('');
  const [done,setDone] = useState(null);
  const [busy,setBusy] = useState(false);
  const rows = cart.map(item=>{
    const model = cars.find(c=>c.id===item.car);
    const days = rentalDays(item.start,item.end);
    const issue = periodError(records,item.car,item.start,item.end,today());
    return {...item,model,days,issue,cost:issue?0:totalPrice(model,days)}
  });
  const blocked = loading || error || busy || rows.some(r=>r.issue);
  const sum = rows.reduce((s,r)=>s+r.cost,0);
  function update(car,patch){
    setMessage('');
    saveCart(cart.map(item=>item.car===car?{...item,...patch}:item));
  }
  async function submit(e){
    e.preventDefault();
    if(blocked) return;
    const errors = validateBooking({...cart[0],name:client,phone},cars);
    if(errors.name||errors.phone) return setMessage(errors.name||errors.phone);
    setBusy(true);
    try {
      await createOrder(cart);
      setDone(sum);
      saveCart([]);
    } catch(err){setMessage(storageMessage(err))}
    finally {setBusy(false)}
  }
  return <><Intro title={done?'Заказ оформлен':'Корзина'} kicker="Аренда автомобилей">{done?'Бронирования сохранены на этом устройстве.':'Укажите даты для каждой машины. Скидка за срок аренды применяется автоматически.'}</Intro>
    <div className="container spacer-bottom">
    {done?<div className="service-panel empty"><h2>Стоимость аренды — {money(done)}</h2><Link className="btn" to="/services/account">Мои бронирования</Link></div>:
    !cart.length?<Empty>Корзина пока пуста.</Empty>:
    <div className="order">
      <div className="stack">{rows.map(({model,car,start,end,days,issue,cost})=>
        <article className="service-panel stack" key={car}>
          <div className="split"><Photo name={model.image} alt={model.name}/><div><h3>{model.name}</h3>{money(model.price)} / сутки</div>
            <button disabled={busy} className="plain" aria-label={'Удалить '+model.name} onClick={()=>{saveCart(cart.filter(r=>r.car!==car));setMessage('')}}><Icon name="close"/></button>
          </div>
          <div className="dates">
            <label className="field">Получение<input disabled={busy} className="form-control" type="date" min={today()} value={start} onChange={e=>{
              const date=e.target.value;
              update(car,{start:date,end:date&&date>=end?shiftDay(date,1):end})
            }}/></label>
            <label className="field">Возврат<input disabled={busy} className="form-control" type="date" min={shiftDay(start||today(),1)} value={end} onChange={e=>update(car,{end:e.target.value})}/></label>
          </div>
          {issue?<span role="alert">{issue}</span>:<div className="split"><span>{days} сут. {discount(days)>0 && '· скидка '+discount(days)+'%'}</span><b>{money(cost)}</b></div>}
        </article>)}
        <Link className="text-link" to="/catalog">+ Добавить автомобиль</Link>
      </div>
      <form className="service-panel stack" onSubmit={submit}>
        <h2>Ваш заказ</h2>
        <div className="split">Аренда <b>{blocked?'—':money(sum)}</b></div>
        <small>Отдельно вносится возвратный залог {money(rows.reduce((s,r)=>s+r.model.deposit,0))}.</small>
        <label className="field">Имя<input className="form-control" autoComplete="name" required value={client} onChange={e=>setClient(e.target.value)}/></label>
        <label className="field">Телефон<input className="form-control" type="tel" placeholder="+7 (___) ___-__-__" required value={phone} onChange={e=>setPhone(e.target.value)}/></label>
        {(message||error)&&<span role="alert">{message||error}</span>}
        <button className="btn" disabled={!!blocked}>Оформить заказ</button>
        <small>Демо-бронирование без оплаты. Имя и телефон из формы не сохраняются.</small>
      </form>
    </div>}</div></>
}

export function Reviews({initialCar}){
  const {name} = useContext(Shop);
  const [reviews,save] = useSaved('reviews',[]);
  const [step,go] = useState(0);
  const [car,choose] = useState(initialCar.name);
  const [rating,rate] = useState(0);
  const [author,sign] = useState(name);
  const [text,write] = useState('');
  const review = {car,rating,author:author.trim()||'Гость',text:text.trim()};
  const card = r=><div className="service-panel stack" key={r.id}>
    <div className="split"><b>{r.car}</b><span aria-label={r.rating+' из 5'}>{'★'.repeat(r.rating)}</span></div>
    <p>{r.text}</p><small>{r.author}</small></div>;
  function next(){
    if(step<2) return go(step+1);
    save([{...review,id:crypto.randomUUID()},...reviews]);
    go(3);write('');rate(0);
  }
  return <div className="order reviews"><div className="service-panel stack">
    {step<3?<><small>Шаг {step+1} из 3</small><h2>{['Оцените поездку','Поделитесь впечатлениями','Проверьте отзыв'][step]}</h2>
      {step===0&&<><label className="field">Автомобиль<select className="form-select" value={car} onChange={e=>choose(e.target.value)}>{cars.map(c=><option key={c.id}>{c.name}</option>)}</select></label>
      <div className="stars">{[1,2,3,4,5].map(n=><button key={n} aria-label={n+' из 5'} aria-pressed={n===rating} className={n<=rating?'lit':''} onClick={()=>rate(n)}>★</button>)}</div></>}
      {step===1&&<><label className="field">Ваше имя<input className="form-control" placeholder="Гость" maxLength={40} value={author} onChange={e=>sign(e.target.value)}/></label>
      <label className="field">Что запомнилось?<textarea className="form-control" rows={4} maxLength={800} value={text} onChange={e=>write(e.target.value)}/></label><small>От 5 символов · {text.trim().length}/800</small></>}
      {step===2&&card(review)}
      <div className="split">{step>0&&<button className="plain" onClick={()=>go(step-1)}>Назад</button>}<button className="btn" disabled={!rating||(step>0&&review.text.length<5)} onClick={next}>{['Далее','Предпросмотр','Сохранить отзыв'][step]}</button></div></>:
      <><h2 role="status">Отзыв сохранён</h2><button className="btn" onClick={()=>go(0)}>Оставить ещё один</button></>}
  </div><div className="stack"><h2>Мои отзывы · {reviews.length}</h2><small>Отзывы видны только в этом браузере.</small>{reviews.map(card)}</div></div>
}
