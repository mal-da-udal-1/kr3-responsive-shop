import {randomUUID} from 'node:crypto';

function setup(server) {
  const key = randomUUID();
  const rooms = new Map();
  let active = 0;
  server.httpServer?.once('listening',()=>console.log('Код консультанта для /#/operator: '+key));
  server.middlewares.use('/api/chat',async (req,res)=>{
    res.setHeader('Content-Type','application/json');
    res.setHeader('Cache-Control','no-store');
    function end(data,status=200){
      res.statusCode=status;
      res.end(JSON.stringify(data));
    }
    if(req.method!=='POST'||req.headers['content-type']!=='application/json') return end({},400);
    try {
      let body='';
      req.setEncoding('utf8');
      for await (const part of req){
        body+=part;
        if(body.length>4096) return end({},413);
      }
      const {room,token,text} = JSON.parse(body);
      const admin=token===key;
      if(token!==undefined&&!admin) return end({},403);
      if(admin) active=Date.now();
      if(room && !/^[a-f0-9-]{36}$/.test(room)) return end({},400);
      if(text){
        if(!room || typeof text!=='string'||text.length>500||!text.trim()) return end({},400);
        if(!rooms.has(room)&&rooms.size>=100) return end({},429);
        const list=rooms.get(room)||[];
        rooms.set(room,[...list,{role:admin?'Консультант':'Клиент',text}].slice(-100));
      }
      end({online:Date.now()-active<8000,messages:rooms.get(room)||[],rooms:admin?[...rooms.keys()]:undefined});
    } catch {end({},400)}
  });
}
export default {name:'local-chat',configureServer:setup,configurePreviewServer:setup};
