import {Shortcut, Heart, Add} from './Shop';
import { useState, useRef, useEffect, useId } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Collapse } from 'bootstrap';
import { ThemeToggle } from './ThemeToggle';
import { createRental, storageMessage } from './rentalStore';
import { cars, classes, gears, site, faqs } from './data';
import { money, totalPrice, rentalDays, today, formatDate, validateBooking } from './utils';

export function Icon({name='arrow',size=22,...props}) {const paths={
 heart:<path d="M12 21 3.8 12.6C-1 7 6 0 12 6.4 18 0 25 7 20.2 12.6Z"/>,
 cart:<><path d="M2 3h3l3 13h11l3-10H6"/><circle cx="9" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></>,
 profile:<><circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></>,
 grid:<>{[3,14].flatMap(x=>[3,14].map(y=><rect key={x+'-'+y} x={x} y={y} rx="1.5" width="7" height="7"/>))}</>,
 chat:<path d="M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4ZM8 10h8m-8 4h5"/>,
 arrow:<><path d="M5 19 19 5M5 5h14v14"/></>,shield:<><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/></>,clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/></>,pin:<><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,car:<><path d="m4 10 2-6h12l2 6M3 10h18v8H3zM6 18v3m12-3v3M6 14h2m8 0h2"/></>,users:<><circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/></>,gear:<><circle cx="12" cy="12" r="3"/><path d="m10 3 4 0 1 3 3 1 3 3v4l-3 1-1 3-3 3h-4l-1-3-3-1-3-3v-4l3-1 1-3z"/></>,phone:<path d="m6 3 4 5-3 3c2 3 3 4 6 6l3-3 5 4-2 3C10 22 2 13 3 5z"/>,chevronUp:<path d="m6 15 6-6 6 6"/>,check:<path d="m5 12 4 4L20 5"/>,mail:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></>,close:<path d="m6 6 12 12M6 18 18 6"/>,menu:<path d="M4 6h16M4 12h16M4 18h16"/>};return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]||paths.arrow}</svg>}
export const Photo=({name,...props})=><img src={`${import.meta.env.BASE_URL}images/${name}.jpg`} {...props}/>;
export function Logo(){return <><span className="logo-symbol"><Icon name="car" size={23}/></span>Авто<span>Прокат</span></>}
export function Header(){
 const [open,setOpen]=useState(false);
 const location=useLocation();
 useEffect(()=>setOpen(false),[location]);
 useEffect(()=>{const listener=e=>{if(e.key==='Escape')setOpen(false)};document.addEventListener('keydown',listener);return()=>document.removeEventListener('keydown',listener)},[]);
 return <>
  <div className="topbar"><div className="container"><span><Icon name="pin" size={13}/> Москва · выдача в центре</span><span>{site.hours} <span className="topbar-dot">●</span></span></div></div>
  <header className="header"><div className="container header__inner navbar navbar-expand-lg">
   <Link to="/" className="logo" aria-label="АвтоПрокат — главная"><Logo/></Link>
   <nav className={open?'open':''} id="main-nav" aria-label="Основная навигация">{[['/','Главная'],['/catalog','Автомобили'],['/prices','Цены и условия'],['/contacts','О компании']].map(([to,label])=><NavLink end={to==='/'} to={to} key={to}>{label}</NavLink>)}</nav>
   <div className="header-actions">
    <a className="header__phone" href={site.phoneHref}><Icon name="phone" size={15}/> {site.phone}</a>
    <Link className="btn header-rent" to="/#booking">Выбрать автомобиль</Link>
   </div>

   <button className="menu navbar-toggler" onClick={()=>setOpen(!open)} aria-label={open?'Закрыть меню':'Открыть меню'} aria-expanded={open} aria-controls="main-nav"><Icon name={open?'close':'menu'}/></button>
   <div className="shortcuts">
    <ThemeToggle/>
    <Shortcut icon="heart" label="Избранное" to="/favorites"/>
    <Shortcut icon="grid" label="Сервисы" to="/services/compare"/>
    <Shortcut icon="cart" label="Корзина" to="/cart"/>
    <Shortcut icon="profile" label="Профиль" to="/services/account"/>
   </div>
  </div></header>
 </>
}
export function Footer(){
 const directions=`https://yandex.ru/maps/?rtext=~${site.coords[0]},${site.coords[1]}&rtt=auto`;
 return <footer className="footer"><div className="container">
  <div className="row g-4 footer__top">
   <div className="col-12 col-lg-4 footer-brand"><Link to="/" className="logo" aria-label="АвтоПрокат — главная"><Logo/></Link><p>Сдаём автомобили в аренду в Москве на срок от суток.</p></div>
   <div className="col-12 col-sm-6 col-lg-4 footer-route">
    <h3 className="footer-title">Ваш маршрут</h3>
    <div className="footer-nav">
     <Link to="/services/account"><span className="footer-emoji" aria-hidden="true">👤</span>Личный кабинет</Link>
     <Link to="/catalog"><span className="footer-emoji" aria-hidden="true">🚘</span>Каталог автомобилей</Link>
     <Link to="/prices"><span className="footer-emoji" aria-hidden="true">🏷️</span>Цены и условия</Link>
     <Link to="/contacts"><span className="footer-emoji" aria-hidden="true">🏢</span>О нас и контакты</Link>
    </div>
   </div>
   <div className="col-12 col-sm-6 col-lg-4 footer-contacts"><div className="footer-contact-block">
    <h3 className="footer-title">На связи</h3>
    <ul className="footer-contact-list">
     <li><span className="footer-emoji" aria-hidden="true">📍</span><a href={directions} target="_blank" rel="noopener noreferrer">{site.address}</a></li>
     <li><span className="footer-emoji" aria-hidden="true">📞</span><a className="footer-phone" href={site.phoneHref}>{site.phone}</a></li>
     <li><span className="footer-emoji" aria-hidden="true">🕘</span><span>{site.hours}</span></li>
     <li><span className="footer-emoji" aria-hidden="true">✉️</span><a href={`mailto:${site.email}`}>{site.email}</a></li>
    </ul>
    <div className="socials">{site.socials.map(s=><a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer"><span className="footer-emoji" aria-hidden="true">{s.name==='Telegram'?'📨':'💬'}</span>{s.name} ↗</a>)}</div>
   </div></div>
  </div>
  <div className="footer__bottom"><span>© {new Date().getFullYear()} АвтоПрокат. Все права защищены.</span><Link to="/privacy">Конфиденциальность</Link><span className="protected"><Icon name="shield" size={16}/> все данные защищены</span></div>
 </div></footer>
}
export function Eyebrow({children}){return <div className="eyebrow">{children}</div>}
export function Intro({title,children,kicker='Свобода выбирать'}){return <div className="page-intro container"><div className="breadcrumb"><Link to="/">Главная</Link><span>/</span>{title}</div><Eyebrow>{kicker}</Eyebrow><h1>{title}</h1><p>{children}</p></div>}
export function CTA(){return <div className="cta-band"><div><Eyebrow>От планов — к впечатлениям</Eyebrow><h3>Ваша следующая поездка начинается здесь</h3><p>Выберите автомобиль, который подходит именно вам.</p></div><Link className="btn btn--lime" to="/catalog">Выбрать автомобиль <Icon size={17}/></Link></div>}
export function CarCard({car,onDetails}){return <article className="car card h-100"><div className="car__photo"><Photo name={car.image} alt={car.name} loading="lazy" width="600" height="400"/><Heart car={car}/><span className="tag badge">{classes[car.class]}</span></div><div className="car__body card-body"><div className="car-label">{car.tag}</div><h3>{car.name}</h3><div className="specs"><span><Icon name="gear" size={14}/>{gears[car.gear]}</span><span><Icon name="users" size={14}/>{car.seats} {car.seats === 5 ? 'мест' : 'места'}</span><span>{car.engine}</span></div><div className="car__price"><div><b>{money(car.price)}</b> <span>/ сутки</span></div><button className="details-btn" aria-label={`Подробнее о ${car.name}`} onClick={()=>onDetails(car)}>Подробнее ↗</button></div><div className="card-tools"><Link to={`/services/compare?car=${car.id}`}>Сравнить</Link><Link to={`/services/calendar?car=${car.id}`}>Свободные даты</Link></div><Add car={car}/><Link className="btn btn--light" to={`/?car=${car.id}#booking`}>Забронировать <Icon size={16}/></Link></div></article>}
export function CarGrid({items=cars,onDetails}){return <div className="row g-4">{items.map(car=><div className="col-12 col-md-6 col-xl-4" key={car.id}><CarCard car={car} onDetails={onDetails}/></div>)}</div>}
export function CarModal({car,onClose}){const ref=useRef(null),closeRef=useRef(onClose);closeRef.current=onClose;useEffect(()=>{const el=ref.current;if(car&&!el.open)el.showModal();if(!car&&el.open)el.close();},[car]);useEffect(()=>{const el=ref.current;const close=()=>closeRef.current();el.addEventListener('close',close);return()=>el.removeEventListener('close',close)},[]);return <dialog ref={ref} className="dialog" aria-labelledby="dialog-title" onClick={e=>{if(e.target===ref.current){const r=ref.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();}}}><button className="dialog__close" aria-label="Закрыть характеристики" onClick={onClose}><Icon name="close"/></button>{car&&<><Photo name={car.image} alt={car.name}/><div className="dialog__body"><Eyebrow>{classes[car.class]}-класс</Eyebrow><h2 id="dialog-title">{car.name}</h2><p>{car.desc}</p><dl><dt>Коробка передач</dt><dd>{gears[car.gear]}</dd><dt>Двигатель</dt><dd>{car.engine} · {car.power}</dd><dt>Количество мест</dt><dd>{car.seats}</dd><dt>Стоимость в сутки</dt><dd>{money(car.price)}</dd><dt>Возвратный залог</dt><dd>{money(car.deposit)}</dd></dl><p className="fine">Фотографии и комплектации иллюстрируют модели. Тарифы демонстрационные.</p><Add car={car} close={onClose}/><Link className="btn" onClick={onClose} to={`/?car=${car.id}#booking`}>Забронировать <Icon size={17}/></Link></div></>}</dialog>}
export function CarOptions(){return cars.map(car=><option value={car.id} key={car.id}>{car.name} — {money(car.price)}/сутки</option>)}
export function Booking(){const location=useLocation();const [values,setValues]=useState({car:'',start:'',end:'',name:'',phone:''});const [errors,setErrors]=useState({});const [success,setSuccess]=useState('');const statusRef=useRef(null),formRef=useRef(null);useEffect(()=>{const query = new URLSearchParams(location.search);
 const chosen = query.get('car');
 if (cars.some(car => car.id === chosen)) {
   const start = query.get('start'), end = query.get('end');
   const dates = start && end && Number.isFinite(rentalDays(start,end)) ? {start,end} : {};
   setValues(previous => ({...previous, car:chosen, ...dates}));
   setErrors({}); setSaveError(''); setSuccess('');
 }},[location.search]);useEffect(()=>{if(success)statusRef.current?.focus()},[success]);const days=rentalDays(values.start,values.end),car=cars.find(c=>c.id===values.car),validPeriod=Number.isInteger(days)&&days>0&&days<=365;
 const [saving, setSaving] = useState(false);
 const [saveError, setSaveError] = useState('');
 const update = event => {
   const { name, value } = event.target;
   setValues(previous => ({ ...previous, [name]: value }));
   setErrors(previous => ({ ...previous, [name]: '' }));
   setSuccess(''); setSaveError('');
 };
 async function submit(event) {
   event.preventDefault();
   if (saving) return;
   const issues = validateBooking(values, cars);
   setErrors(issues); setSaveError(''); setSuccess('');
   if (Object.keys(issues).length) {
     formRef.current.elements[Object.keys(issues)[0]].focus();
     return;
   }
   setSaving(true);
   try {
     await createRental({ car: car.id, start: values.start, end: values.end });
     setSuccess(`${values.name.trim()}, поездка добавлена в кабинет. ${car.name}: ${formatDate(values.start)} — ${formatDate(values.end)}, ${days} сут. Аренда: ${money(totalPrice(car, days))}. Возвратный залог: ${money(car.deposit)}.`);
   } catch (error) {
     setSaveError(storageMessage(error));
   } finally { setSaving(false); }
 }
 const field=(name,label,type='text',placeholder='')=><div className="col-12 col-sm-6"><label className="field" htmlFor={`booking-${name}`}>{label} *<input className={`form-control ${errors[name]?'is-invalid':''}`} id={`booking-${name}`} name={name} type={type} placeholder={placeholder} value={values[name]} onChange={update} required autoComplete={name==='name'?'given-name':name==='phone'?'tel':undefined} min={type==='date'?today():undefined} maxLength={type==='tel'?25:type==='text'?80:undefined} aria-invalid={!!errors[name]} aria-describedby={`booking-${name}-error`}/><span className="error" id={`booking-${name}-error`}>{errors[name]}</span></label></div>;
 return <section className="section" id="booking"><div className="booking-wrap"><div className="booking-copy"><Eyebrow>Первый шаг к поездке</Eyebrow><h2>Куда отправимся?</h2><p>Выберите автомобиль и даты. Мы сразу покажем стоимость вашей поездки.</p>{['Найдите подходящий автомобиль','Укажите даты и контакты','Проверьте вашу заявку'].map((step,i)=><div className="step" key={step}><i>{i+1}</i>{step}</div>)}<div className="booking-security"><Icon name="shield" size={22}/><span>все данные защищены</span></div></div><form ref={formRef} id="booking-form" noValidate onSubmit={submit}><div className="row g-3"><div className="col-12"><label className="field" htmlFor="booking-car">Автомобиль *<select className={`form-select ${errors.car?'is-invalid':''}`} id="booking-car" name="car" value={values.car} onChange={update} required aria-invalid={!!errors.car} aria-describedby="booking-car-error"><option value="">Выберите автомобиль</option><CarOptions/></select><span className="error" id="booking-car-error">{errors.car}</span></label></div>{field('start','Начало аренды','date')}{field('end','Окончание аренды','date')}{field('name','Ваше имя','text','Как к вам обращаться')}{field('phone','Номер телефона','tel','+7 (999) 123-45-67')}</div>{car && <Link className="booking-calendar-link" to={`/services/calendar?car=${car.id}`}>Посмотреть свободные даты ↗</Link>}<div className="booking-estimate" aria-live="polite">{car&&validPeriod?<><span>Аренда за {days} сут.</span><strong>{money(totalPrice(car,days))}</strong><small>Возвратный залог: {money(car.deposit)}</small></>:<span>Выберите автомобиль и даты для расчёта стоимости.</span>}</div><div className="form-bottom justify-content-end"><button className="btn" type="submit" disabled={saving || Boolean(success)}>{saving ? 'Сохранение…' : 'Забронировать'} <Icon size={16}/></button></div>{saveError && <p className="service-error" role="alert">{saveError}</p>}{success&&<div className="form-status alert alert-success" role="status" ref={statusRef} tabIndex="-1">{success} <Link className="text-link" to="/services/account">Открыть кабинет ↗</Link></div>}</form></div></section>
}
function FAQItem({question,answer,index,group}){const ref=useRef(null),instance=useRef(null),[open,setOpen]=useState(false);const id=`faq-${group}-${index}`;useEffect(()=>{const node=ref.current;instance.current=new Collapse(node,{toggle:false});const show=()=>setOpen(true),hide=()=>setOpen(false);node.addEventListener('show.bs.collapse',show);node.addEventListener('hide.bs.collapse',hide);return()=>{instance.current.dispose();node.removeEventListener('show.bs.collapse',show);node.removeEventListener('hide.bs.collapse',hide)}},[]);return <div className="accordion-item"><h3 className="accordion-header"><button className={`accordion-button ${open?'':'collapsed'}`} aria-expanded={open} aria-controls={id} onClick={()=>instance.current.toggle()}>{question}</button></h3><div id={id} ref={ref} className="accordion-collapse collapse"><div className="accordion-body">{answer}</div></div></div>}
export function FAQ({compact=false}){const group=useId().replace(/:/g,'');return <section className="section faq"><Eyebrow>Ответы рядом</Eyebrow><h2>Ничего лишнего.<br/>Только нужные ответы.</h2><div className="accordion accordion-flush mt-4">{(compact?faqs.slice(0,3):faqs).map(([q,a],i)=><FAQItem key={q} group={group} index={i} question={q} answer={a}/>)}</div></section>}
