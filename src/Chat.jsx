import {useEffect,useRef,useState} from 'react';
import {useLocation,Link} from 'react-router-dom';
import {Icon} from './components';
import {faqs,site} from './data';

const local = ['127.0.0.1','localhost'].includes(location.hostname) && location.protocol!=='file:';
const answers = [
  [/срок|сут|дней/,faqs[0][1]],
  [/скид|акци/,faqs[1][1]],
  [/документ|прав[ао]|возраст|стаж|лет/,faqs[2][1]],
  [/пробег|входит|страх/,faqs[3][1]],
  [/продл/,faqs[4][1]],
  [/брон|заказ/,'В карточке машины нажмите «В корзину». Выберите даты, укажите имя и телефон, затем нажмите «Оформить заказ».'],
  [/залог|депозит/,'От 10 000 до 60 000 ₽ в зависимости от модели. Залог возвращается после проверки в течение 10 рабочих дней.'],
  [/стоим|цен|тариф|сколько/,'От 2 400 ₽ в сутки. В разделе «Цены и условия» есть калькулятор для каждой модели.'],
  [/адрес|офис|контакт|где|час|телефон/,site.address+'. '+site.hours+'. '+site.phone]
];

function Messages({messages,send}){
  const [text,set]=useState('');
  const log=useRef();
  const [busy,wait]=useState(false);
  useEffect(()=>{log.current.scrollTop=log.current.scrollHeight},[messages.length]);
  return <><div className="conversation" role="log" ref={log}>
    {messages.map(({role,text},i)=><div className={role==='Клиент'?'customer':''} key={i}><small>{role}</small>{text}</div>)}
  </div>
  <form className="message-form" onSubmit={async e=>{
    e.preventDefault();
    if(!text.trim()||busy)return;
    wait(true);
    if(await send(text.trim()))set('');
    wait(false)
  }}><input className="form-control" aria-label="Сообщение" placeholder="Напишите сообщение" maxLength={500} value={text} disabled={busy} onChange={e=>set(e.target.value)}/>
    <button className="btn" aria-label="Отправить" disabled={busy||!text.trim()}><Icon size={18}/></button></form></>
}

function Live({token,room,choose}){
  const [data,show]=useState({rooms:[],messages:[]});
  const [error,warn]=useState('');
  const version=useRef(0);
  async function load(text){
    const id=++version.current;
    try{
      const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,room,text})});
      if(!response.ok) throw Error(response.status===403?'Неверный код консультанта':'Чат недоступен');
      const result=await response.json();
      if(id===version.current){show(result);warn('')}
      return true;
    } catch(err){warn(err.message==='Неверный код консультанта'?err.message:'Нет связи с сервером чата.');return false}
  }
  useEffect(()=>{
    load();
    const timer=setInterval(()=>load(),2000);
    return ()=>{clearInterval(timer);version.current++}
  },[room,token]);
  return <>
    {error&&<span role="alert">{error}</span>}
    {token?<label className="field">Диалоги<select className="form-select" value={room} onChange={e=>choose(e.target.value)}>
      <option value="">{data.rooms.length?'Выберите клиента':'Нет обращений'}</option>
      {data.rooms.map(id=><option key={id} value={id}>Клиент {id.slice(0,8)}</option>)}
    </select></label>:<small>{data.online?'Консультант на связи':'Консультант не в сети. Оставьте сообщение и дождитесь ответа здесь.'}</small>}
    {room&&<Messages messages={data.messages} send={load}/>}
  </>
}

export function Operator(){
  const [token,login]=useState('');
  const [room,choose]=useState('');
  return <div className="container service-page"><h1>Чат консультанта</h1>
    <div className="service-panel stack">{token?<><Live key={room} room={room} choose={choose} token={token}/><button className="plain" onClick={()=>{login('');choose('')}}>Выйти</button></>:
    <form className="stack" onSubmit={e=>{e.preventDefault();login(e.target.elements.code.value.trim())}}>
      <label className="field">Код из окна запуска сайта<input className="form-control" name="code" type="password" required/></label>
      <button className="btn">Войти</button></form>}</div></div>
}

export function Chat(){
  const [open,toggle]=useState(false);
  const [live,switchMode]=useState(false);
  const [room]=useState(()=>sessionStorage.getItem('ap-room')||crypto.randomUUID());
  const [messages,show]=useState([{role:'Автопомощник',text:'Здравствуйте! Подскажу, какие нужны документы, сколько стоит аренда и как оформить заказ.'}]);
  const {pathname}=useLocation();
  useEffect(()=>{sessionStorage.setItem('ap-room',room)},[room]);
  if(pathname==='/operator')return null;
  function reply(text){
    const answer=answers.find(([pattern])=>pattern.test(text.toLowerCase()))?.[1]||'Попробуйте спросить о цене, залоге, сроке, пробеге или адресе офиса. Другие вопросы можно задать по телефону '+site.phone+'.';
    show(list=>[...list,{role:'Клиент',text},{role:'Автопомощник',text:answer}]);
    return true;
  }
  return <>{open&&<aside className="service-panel stack chat-window" aria-label="Чат с консультантом" onKeyDown={e=>{if(e.key==='Escape')toggle(false)}}>
    <div className="split"><strong>Консультация по аренде</strong><button className="plain" aria-label="Закрыть чат" onClick={()=>toggle(false)}><Icon name="close"/></button></div>
    {local&&<button className="plain" onClick={()=>switchMode(!live)}>{live?'Вернуться к автопомощнику':'Написать консультанту'}</button>}
    {live?<Live room={room}/>:<>
      <div className="quick">{['Документы','Скидки','Залог'].map(q=><button key={q} onClick={()=>reply(q)}>{q}</button>)}</div>
      <Messages messages={messages} send={reply}/>
      {!local&&<Link to="/contacts" onClick={()=>toggle(false)}>Контакты компании ↗</Link>}
    </>}
  </aside>}
    <button className="chat-launch" title="Чат с консультантом" aria-label="Чат с консультантом" aria-expanded={open} onClick={()=>toggle(!open)}><Icon name={open?'close':'chat'} size={24}/></button></>
}
