let data=[['101','Лекционная аудитория',80,['Проектор','Доска'],['projector','board'],['10:45','14:15']],['102','Учебная аудитория',30,['Компьютеры','Проектор'],['computer','projector'],['09:00','12:30']],['103','Компьютерный класс',24,['Компьютеры','Интерактивная доска'],['computer','board'],['10:45']],['201','Семинарская аудитория',25,['Доска','Проектор'],['board','projector'],['09:00','16:00']],['202','Лекционная аудитория',60,['Проектор','Доска'],['projector','board'],['now','12:30']],['203','Учебная аудитория',35,['Компьютеры'],['computer'],['14:15']],['204','Малая переговорная',12,['Интерактивная доска'],['board'],['now']],['205','Компьютерный класс',28,['Компьютеры','Проектор'],['computer','projector'],['10:45','16:00']],['206','Учебная аудитория',40,['Проектор'],['projector'],['09:00']],['301','Конференц-зал',100,['Проектор','Интерактивная доска'],['projector','board'],['12:30','14:15']],['302','Учебная аудитория',20,['Доска'],['board'],['16:00']],['303','Проектная лаборатория',18,['Компьютеры','Интерактивная доска'],['computer','board'],['10:45','14:15']]].map(x=>({id:x[0],name:x[1],capacity:x[2],equipment:x[3],keys:x[4],busy:x[5]}));
const defaultRooms=data.map(r=>({...r,equipment:[...r.equipment],keys:[...r.keys],busy:[...r.busy]}));
try{const saved=localStorage.getItem('upRooms');if(saved)data=JSON.parse(saved)}catch{}
const equipmentNames={projector:'Проектор',computer:'Компьютеры',board:'Интерактивная доска'};
function persistRooms(){localStorage.setItem('upRooms',JSON.stringify(data))}
const $=id=>document.getElementById(id),all=()=>JSON.parse(localStorage.getItem('upBookings')||'[]'),save=a=>localStorage.setItem('upBookings',JSON.stringify(a));let current=null,view='grid';$('date').value=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
function status(r,t){if(all().some(b=>b.room===r.id&&b.date===$('date').value&&b.time===t))return'booked';return r.busy.includes(t)?'busy':'free'}
function render(){let q=$('q').value.toLowerCase(),cap=+$('capacity').value,eq=$('equipment').value,t=$('time').value,rows=data.filter(r=>(r.id.includes(q)||r.name.toLowerCase().includes(q))&&r.capacity>=cap&&(eq==='all'||r.keys.includes(eq)));$('total').textContent=data.length;$('free').textContent=data.filter(r=>status(r,t)==='free').length;$('mine').textContent=all().length;$('count').textContent='Найдено аудиторий: '+rows.length;$('roomsGrid').className=view==='grid'?'grid':'list';$('roomsGrid').innerHTML=rows.map(r=>{let s=status(r,t),label=s==='free'?'Свободна':s==='busy'?'Занята':'Забронирована';return '<article class="card"><div class="cardtop"><span class="num">'+r.id+'</span><span class="status '+s+'">'+label+'</span></div><h3>'+r.name+'</h3><div class="muted">Главный корпус · вместимость '+r.capacity+' мест</div><div class="meta">◷ '+(t==='now'?'Сейчас':t)+' · Демо-расписание</div><div class="tags">'+r.equipment.map(e=>'<span class="tag">'+e+'</span>').join('')+'</div><button data-book="'+r.id+'" '+(s!=='free'?'disabled':'')+'>'+(s==='free'?'Забронировать':'Недоступна')+'</button></article>'}).join('');$('empty').hidden=rows.length>0;document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>openBooking(b.dataset.book))}
function openBooking(id){current=data.find(r=>r.id===id);$('roomTitle').textContent='Аудитория '+id;$('roomInfo').textContent=current.name+' · '+current.capacity+' мест';$('slot').value=$('time').value==='now'?'09:00':$('time').value;$('booking').showModal()}
function notify(s){$('toast').textContent=s;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',2300)}
['q','date','time','capacity','equipment'].forEach(id=>$(id).addEventListener(id==='q'?'input':'change',render));$('reset').onclick=()=>{$('q').value='';$('time').value='now';$('capacity').value='0';$('equipment').value='all';render()};$('cards').onclick=()=>{view='grid';$('cards').classList.add('chosen');$('list').classList.remove('chosen');render()};$('list').onclick=()=>{view='list';$('list').classList.add('chosen');$('cards').classList.remove('chosen');render()};$('close').onclick=()=>$('booking').close();
$('bookingForm').onsubmit=e=>{e.preventDefault();let time=$('slot').value;if(status(current,time)!=='free'){notify('Это время уже занято. Выберите другой интервал.');return}let a=all();a.push({id:Date.now(),room:current.id,date:$('date').value,time,name:$('name').value,purpose:$('purpose').value});save(a);$('booking').close();render();notify('Демонстрационная бронь сохранена')};
$('myBtn').onclick=()=>{let a=all();$('bookingList').innerHTML=a.length?a.map(b=>'<div class="bookingrow"><b>Аудитория '+b.room+' · '+b.date+'</b><br>'+b.time+' · '+b.purpose+' <button data-del="'+b.id+'">Отменить</button></div>').join(''):'<p class="muted">Пока нет бронирований.</p>';$('myDialog').showModal();document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{save(all().filter(x=>x.id!==+b.dataset.del));$('myBtn').click();render()})};render();
function adminRender(){
 $('adminRoomCount').textContent='('+data.length+')';
 $('adminRoomsList').innerHTML=data.map(r=>'<div class="admin-room-row"><div><b>'+r.id+' · '+r.name+'</b><small>'+r.capacity+' мест · '+r.equipment.join(', ')+'</small></div><div class="admin-row-actions"><button data-edit="'+r.id+'">Изменить</button><button data-remove="'+r.id+'" class="danger">Удалить</button></div></div>').join('');
 const bs=all();
 $('adminBookingsList').innerHTML=bs.length?bs.map(b=>'<div class="admin-booking-row"><b>Аудитория '+b.room+' · '+b.date+'</b><small>'+b.time+' · '+b.name+' · '+b.purpose+'</small><button data-admin-cancel="'+b.id+'" class="danger">Отменить бронь</button></div>').join(''):'<p class="muted">Бронирований пока нет.</p>';
 document.querySelectorAll('[data-edit]').forEach(btn=>btn.onclick=()=>editRoom(btn.dataset.edit));
 document.querySelectorAll('[data-remove]').forEach(btn=>btn.onclick=()=>{if(!confirm('Удалить аудиторию '+btn.dataset.remove+'?'))return;data=data.filter(r=>r.id!==btn.dataset.remove);persistRooms();render();adminRender();notify('Аудитория удалена')});
 document.querySelectorAll('[data-admin-cancel]').forEach(btn=>btn.onclick=()=>{save(all().filter(b=>b.id!==+btn.dataset.adminCancel));render();adminRender();notify('Бронирование отменено')});
}
function clearRoomForm(){ $('roomForm').reset();$('editId').value='';$('adminRoomId').disabled=false;$('adminCapacity').value=25;$('formHeading').textContent='Добавить аудиторию';}
function editRoom(id){const r=data.find(x=>x.id===id);if(!r)return;$('editId').value=r.id;$('adminRoomId').value=r.id;$('adminRoomId').disabled=true;$('adminRoomName').value=r.name;$('adminCapacity').value=r.capacity;document.querySelectorAll('input[name="equip"]').forEach(x=>x.checked=r.keys.includes(x.value));document.querySelectorAll('input[name="busy"]').forEach(x=>x.checked=r.busy.includes(x.value));$('formHeading').textContent='Изменить аудиторию '+id;$('roomForm').scrollIntoView({behavior:'smooth',block:'start'});}
$('adminBtn').onclick=()=>{adminRender();clearRoomForm();$('adminDialog').showModal()};
$('adminClose').onclick=()=>$('adminDialog').close();
$('formClear').onclick=()=>{clearRoomForm();$('adminRoomId').disabled=false};
$('roomForm').onsubmit=e=>{e.preventDefault();const edit=$('editId').value,id=$('adminRoomId').value.trim();if(!edit&&data.some(r=>r.id.toLowerCase()===id.toLowerCase())){notify('Аудитория с таким номером уже существует');return}
 const keys=[...document.querySelectorAll('input[name="equip"]:checked')].map(x=>x.value);
 const names=keys.map(k=>equipmentNames[k]);
 const busy=[...document.querySelectorAll('input[name="busy"]:checked')].map(x=>x.value);
 const item={id:edit||id,name:$('adminRoomName').value.trim(),capacity:+$('adminCapacity').value,keys,equipment:names,busy};
 if(edit)data=data.map(r=>r.id===edit?item:r);else data.push(item);
 persistRooms();clearRoomForm();$('adminRoomId').disabled=false;render();adminRender();notify(edit?'Изменения сохранены':'Аудитория добавлена');
};

render=function(){
 const q=$('q').value.trim().toLowerCase(),cap=+$('capacity').value,eq=$('equipment').value,t=$('time').value,floor=$('floor').value,state=$('stateFilter').value;
 const rows=data.filter(r=>(r.id.toLowerCase().includes(q)||r.name.toLowerCase().includes(q))&&r.capacity>=cap&&(eq==='all'||r.keys.includes(eq))&&(floor==='all'||r.id.startsWith(floor))&&(state==='all'||status(r,t)===state));
 $('total').textContent=data.length;$('free').textContent=data.filter(r=>status(r,t)==='free').length;$('busyCount').textContent=data.filter(r=>status(r,t)==='busy').length;$('mine').textContent=all().length;$('count').textContent='Найдено аудиторий: '+rows.length;
 const grid=$('roomsGrid');grid.className=view==='grid'?'grid floor-map-view':'list';
 function roomCard(r){const s=status(r,t),label=s==='free'?'Свободна':s==='busy'?'Занята':'Забронирована';return '<article class="card map-room '+s+'" data-state="'+s+'"><div class="cardtop"><span class="num">'+r.id+'</span><span class="status '+s+'">'+label+'</span></div><h3>'+r.name+'</h3><div class="muted">'+r.capacity+' мест</div><div class="tags">'+r.equipment.map(e=>'<span class="tag">'+e+'</span>').join('')+'</div><button data-book="'+r.id+'" '+(s!=='free'?'disabled':'')+'>'+(s==='free'?'Забронировать':'Недоступна')+'</button></article>';}
 if(view==='list'){grid.innerHTML=rows.map(roomCard).join('')}else{
 const floors=floor==='all'?['1','2','3']:[floor];
 grid.innerHTML=floors.map(function(f){const items=rows.filter(r=>r.id.startsWith(f));let top=items.slice(0,4),bottom=items.slice(4,8);return '<section class="floor-plan"><div class="floor-title"><h3>'+f+' этаж</h3><span>'+items.length+' аудиторий</span></div><div class="floor-row">'+items.map(roomCard).join('')+'</div></section>'}).join('');
 }
 $('empty').hidden=rows.length>0;document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>openBooking(b.dataset.book));
};
$('floor').onchange=render;$('stateFilter').onchange=render;
$('heroSearch').onsubmit=e=>{e.preventDefault();$('q').value=$('heroQ').value;$('floor').value='all';$('stateFilter').value='all';render();$('rooms').scrollIntoView({behavior:'smooth'})};
$('findFree').onclick=()=>{$('time').value='now';$('stateFilter').value='free';render()};
$('reset').addEventListener('click',()=>{$('floor').value='all';$('stateFilter').value='all';render()});
$('bottomMy').onclick=()=>$('myBtn').click();$('bottomAdmin').onclick=()=>$('adminBtn').click();
function theme(dark){document.documentElement.classList.toggle('dark',dark);$('themeBtn').textContent=dark?'Светлая':'Тёмная';localStorage.setItem('upTheme',dark?'dark':'light')}
$('themeBtn').onclick=()=>theme(!document.documentElement.classList.contains('dark'));theme(localStorage.getItem('upTheme')==='dark');render();
/* Demo role-based access UI. Replace with Supabase Auth before production use. */
let authMode='login';
const readSession=()=>{try{return JSON.parse(localStorage.getItem('upDemoSession')||'null')}catch{return null}};
let session=readSession();
function updateRoleUI(){
 const roleNames={student:'Студент',teacher:'Преподаватель',admin:'Администратор'};
 $('authBtn').textContent=session?'Выйти':'Войти';
 $('userBadge').hidden=!session;
 $('userBadge').textContent=session?((session.name||session.email)+' · '+roleNames[session.role]):'';
 $('adminBtn').hidden=!session||session.role!=='admin';
 $('bottomAdmin').hidden=!session||session.role!=='admin';
 if(session&&$('name'))$('name').value=session.name||'';
}
function setAuthMode(mode){
 authMode=mode;
 $('authTitle').textContent=mode==='login'?'Вход в систему':'Создание аккаунта';
 $('authNameWrap').hidden=mode==='login';
 $('authName').required=mode==='register';
 $('loginTab').classList.toggle('active',mode==='login');
 $('registerTab').classList.toggle('active',mode==='register');
 $('authForm').querySelector('.auth-submit').textContent=mode==='login'?'Войти':'Зарегистрироваться';
}
$('authBtn').onclick=()=>{
 if(session){if(confirm('Выйти из аккаунта?')){localStorage.removeItem('upDemoSession');session=null;updateRoleUI();notify('Вы вышли из демонстрационного аккаунта')}return}
 setAuthMode('login');$('authDialog').showModal();
};
$('authClose').onclick=()=>$('authDialog').close();
$('loginTab').onclick=()=>setAuthMode('login');
$('registerTab').onclick=()=>setAuthMode('register');
$('authForm').onsubmit=e=>{
 e.preventDefault();
 const email=$('authEmail').value.trim().toLowerCase(),password=$('authPassword').value,role=$('authRole').value;
 if(password.length<6){notify('Пароль должен содержать минимум 6 символов');return}
 let users=[];try{users=JSON.parse(localStorage.getItem('upDemoUsers')||'[]')}catch{}
 if(authMode==='register'){
  if(users.some(u=>u.email===email)){notify('Этот адрес уже зарегистрирован в демо-режиме');return}
  const user={email,password,name:$('authName').value.trim(),role};
  users.push(user);localStorage.setItem('upDemoUsers',JSON.stringify(users));
  session={email,name:user.name,role};localStorage.setItem('upDemoSession',JSON.stringify(session));
 }else{
  const user=users.find(u=>u.email===email&&u.password===password&&u.role===role);
  if(!user){notify('Не найден демо-аккаунт с такими данными. Сначала зарегистрируйтесь.');return}
  session={email:user.email,name:user.name,role:user.role};localStorage.setItem('upDemoSession',JSON.stringify(session));
 }
 $('authDialog').close();updateRoleUI();render();notify('Вы вошли как '+({student:'студент',teacher:'преподаватель',admin:'администратор'}[session.role]));
};
updateRoleUI();
