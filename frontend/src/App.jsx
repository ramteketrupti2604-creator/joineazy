import { useState, useEffect } from 'react';
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function App(){
  const [user,setUser] = useState(JSON.parse(localStorage.getItem('user')||'null'));
  const [token,setToken] = useState(localStorage.getItem('token')||'');
  const [view,setView] = useState('dashboard');
  const [assignments,setAssignments] = useState([]);
  const [groups,setGroups] = useState([]);
  const [subs,setSubs] = useState([]);
  const [analytics,setAnalytics] = useState(null);
  const [authMode,setAuthMode] = useState('login');
  const [form,setForm] = useState({name:'',email:'',password:'',role:'student'});
  const [groupForm,setGroupForm] = useState({name:'',members:''});
  const [assignForm,setAssignForm] = useState({title:'',description:'',due_date:'',onedrive_link:'',assigned_to:'all', group_id:''});
  const [confirmId,setConfirmId] = useState(null);
  const [editingId,setEditingId] = useState(null);

  const headers = { 'Content-Type':'application/json', Authorization:`Bearer ${token}` };
  const load = async()=>{
    if(!token) return;
    const a = await fetch(`${API}/api/assignments`,{headers}).then(r=>r.json()).catch(()=>[]);
    const g = await fetch(`${API}/api/groups`,{headers}).then(r=>r.json()).catch(()=>[]);
    const s = await fetch(`${API}/api/submissions`,{headers}).then(r=>r.json()).catch(()=>[]);
    setAssignments(Array.isArray(a)?a:[]);
    setGroups(Array.isArray(g)?g:[]);
    setSubs(Array.isArray(s)?s:[]);
    if(user?.role==='admin'){
      const an = await fetch(`${API}/api/analytics`,{headers}).then(r=>r.json()).catch(()=>null);
      if(an && an.totalStudents!==undefined) setAnalytics(an);
    }
  };
  useEffect(()=>{ load(); },[token]);

  const login = async(e)=>{
    e.preventDefault();
    const r = await fetch(`${API}/api/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:form.email,password:form.password})}).then(r=>r.json());
    if(r.token){ localStorage.setItem('token',r.token); localStorage.setItem('user',JSON.stringify(r.user)); setToken(r.token); setUser(r.user); }
    else alert(r.msg);
  };
  const register = async(e)=>{
    e.preventDefault();
    const r = await fetch(`${API}/api/auth/register`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)}).then(r=>r.json());
    if(r.token){ localStorage.setItem('token',r.token); localStorage.setItem('user',JSON.stringify(r.user)); setToken(r.token); setUser(r.user); }
    else alert(r.msg);
  };
  const logout = ()=>{ localStorage.clear(); setUser(null); setToken(''); setGroups([]); setAssignments([]); setSubs([]); setAnalytics(null); };
  const createGroup = async(e)=>{
    e.preventDefault();
    await fetch(`${API}/api/groups`,{method:'POST',headers,body:JSON.stringify({name:groupForm.name, members: groupForm.members.split(',').map(s=>s.trim()).filter(Boolean)})});
    setGroupForm({name:'',members:''}); load();
  };
  const createAssign = async(e)=>{
    e.preventDefault();
    if(editingId){
      await fetch(`${API}/api/assignments/${editingId}`,{method:'PUT',headers,body:JSON.stringify(assignForm)});
      setEditingId(null);
    } else {
      await fetch(`${API}/api/assignments`,{method:'POST',headers,body:JSON.stringify(assignForm)});
    }
    setAssignForm({title:'',description:'',due_date:'',onedrive_link:'',assigned_to:'all', group_id:''}); load();
  };
  const startEdit = (a)=>{
    setEditingId(a.id);
    setAssignForm({title:a.title||'', description:a.description||'', due_date:a.due_date?.slice(0,10)||'', onedrive_link:a.onedrive_link||'', assigned_to:a.assigned_to||'all', group_id:a.group_id||''});
    window.scrollTo({top:0, behavior:'smooth'});
  };
  const submitStep1 = async(assignId, groupId)=>{
    await fetch(`${API}/api/submissions`,{method:'POST',headers,body:JSON.stringify({assignment_id:assignId, group_id:groupId})});
    setConfirmId(assignId); load();
  };
  const submitStep2 = async(assignId, groupId)=>{
    await fetch(`${API}/api/submissions/confirm`,{method:'PUT',headers,body:JSON.stringify({assignment_id:assignId, group_id:groupId})});
    setConfirmId(null); load(); alert('Submission Confirmed! 🎉');
  };

  const inputCls = "w-full border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 p-3 rounded-xl outline-none transition";
  const btnPrimary = "w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 hover:from-indigo-700 hover:to-fuchsia-600 text-white p-3 rounded-xl font-bold shadow-lg shadow-indigo-200 active:scale-[0.98] transition";
  const navBtn = (active) => active ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-3 md:px-7 py-2.5 rounded-full font-bold shadow-lg shadow-indigo-200 text-xs md:text-sm whitespace-nowrap shrink-0" : "bg-white text-gray-700 px-3 md:px-7 py-2.5 rounded-full font-semibold shadow-sm border border-gray-100 hover:shadow-md text-xs md:text-sm whitespace-nowrap shrink-0";

  if(!user) return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 flex items-center justify-center p-4">
      <div className="relative bg-white/95 backdrop-blur p-6 md:p-8 rounded-[24px] shadow-2xl w-full max-w-md">
        <div className="w-14 h-14 bg-gradient-to-r from-indigo-600 to-fuchsia-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg mb-4">🎓</div>
        <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">Joineazy</h1>
        <p className="text-gray-500 mb-5 text-sm">Student, Group & Assignment System • Learn Together</p>
        <div className="bg-gray-100 p-1 rounded-full flex mb-5">
          <button onClick={()=>setAuthMode('login')} className={authMode==='login' ? "flex-1 bg-white shadow py-2.5 rounded-full font-bold text-sm" : "flex-1 py-2.5 font-semibold text-gray-500 text-sm"}>Login</button>
          <button onClick={()=>setAuthMode('register')} className={authMode==='register' ? "flex-1 bg-white shadow py-2.5 rounded-full font-bold text-sm" : "flex-1 py-2.5 font-semibold text-gray-500 text-sm"}>Register</button>
        </div>
        {authMode==='login' ? (
          <form onSubmit={login} className="space-y-3">
            <div><label className="text-xs font-bold text-gray-600 ml-1">EMAIL</label><input className={inputCls} placeholder="you@gmail.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
            <div><label className="text-xs font-bold text-gray-600 ml-1">PASSWORD</label><input type="password" className={inputCls} placeholder="••••••••" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required /></div>
            <button className={btnPrimary}>Login →</button>
            <p className="text-center text-sm text-gray-500">New user? <button type="button" onClick={()=>setAuthMode('register')} className="text-indigo-600 font-bold underline">Register karo</button></p>
          </form>
        ) : (
          <form onSubmit={register} className="space-y-3">
            <div><label className="text-xs font-bold text-gray-600 ml-1">FULL NAME</label><input className={inputCls} placeholder="Apna naam likho" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
            <div><label className="text-xs font-bold text-gray-600 ml-1">EMAIL</label><input className={inputCls} placeholder="you@gmail.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
            <div><label className="text-xs font-bold text-gray-600 ml-1">PASSWORD</label><input type="password" className={inputCls} placeholder="••••••••" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required /></div>
            <div><label className="text-xs font-bold text-gray-600 ml-1">ROLE</label><select className={inputCls} value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="student">👩‍🎓 Student</option><option value="admin">👨‍🏫 Admin / Professor</option></select></div>
            <button className={btnPrimary}>Register as {form.role} →</button>
            <p className="text-center text-sm text-gray-500">Already have account? <button type="button" onClick={()=>setAuthMode('login')} className="text-indigo-600 font-bold underline">Login karo</button></p>
          </form>
        )}
        <div className="mt-5 bg-indigo-50 border border-indigo-100 p-3 rounded-xl text-center"><p className="text-xs font-semibold text-indigo-700">Demo Admin</p><p className="text-xs text-gray-600">admin@joineazy.com / admin123</p></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F4FF] pb-10">
      <header className="sticky top-0 z-20 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 shadow-lg shadow-indigo-200 w-full">
        <div className="w-full max-w-5xl mx-auto px-2 md:px-3 py-2.5 md:py-3 flex justify-between items-center gap-2">
          <div className="flex items-center gap-1.5 md:gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 md:w-10 md:h-10 min-w-[32px] bg-white rounded-lg md:rounded-xl flex items-center justify-center text-base md:text-xl shadow shrink-0">🎓</div>
            <div className="min-w-0">
              <h1 className="font-black text-base md:text-xl leading-none text-white tracking-tight truncate">Joineazy</h1>
              <p className="text-[11px] text-white/70 font-medium hidden sm:block">Learn • Group • Submit</p>
            </div>
            <span className="hidden sm:inline-block ml-1 bg-white/20 text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase backdrop-blur shrink-0">{user.role}</span>
          </div>
          <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
            <div className="w-8 h-8 md:w-9 md:h-9 min-w-[32px] min-h-[32px] bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-md border-2 border-white">
              <span className="text-white font-black text-[13px] md:text-[15px] leading-none">{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</span>
            </div>
            <span className="hidden md:block text-white text-sm font-bold capitalize max-w-[140px] truncate">{user.name}</span>
            <button onClick={logout} className="bg-white text-red-600 hover:bg-red-50 px-2.5 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-bold transition shadow shrink-0">Logout</button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-3 md:px-4 mt-4">
        <div className="bg-white rounded-full p-1.5 shadow-sm border border-gray-100 flex gap-1.5 w-fit max-w-full overflow-x-auto scrollbar-hide">
          <button onClick={()=>setView('dashboard')} className={navBtn(view==='dashboard')}>🏠 Dashboard</button>
          <button onClick={()=>setView('groups')} className={navBtn(view==='groups')}>👥 Groups ({groups.length})</button>
          <button onClick={()=>setView('assignments')} className={navBtn(view==='assignments')}>📚 Assignments ({assignments.length})</button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-3 md:px-4">
      {view==='dashboard' && (
        <div className="pt-5">
          <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 rounded-[20px] p-5 md:p-6 text-white shadow-xl shadow-indigo-200 mb-5 flex justify-between items-center"><div><h2 className="text-xl md:text-2xl font-black capitalize">Namaste, {user.name}! 👋</h2><p className="text-white/80 text-sm mt-1">Aaj ka progress yaha se track karo.</p></div><div className="text-4xl hidden md:block">🚀</div></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {analytics && <>
              <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-gray-100"><div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center mb-2">👩‍🎓</div><p className="text-xs font-bold text-gray-400 uppercase">Total Students</p><h2 className="text-2xl md:text-3xl font-black">{analytics.totalStudents}</h2></div>
              <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-gray-100"><div className="w-9 h-9 bg-violet-100 rounded-xl flex items-center justify-center mb-2">👥</div><p className="text-xs font-bold text-gray-400 uppercase">Total Groups</p><h2 className="text-2xl md:text-3xl font-black">{analytics.totalGroups}</h2></div>
              <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-gray-100"><div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center mb-2">✅</div><p className="text-xs font-bold text-gray-400 uppercase">Confirmed</p><h2 className="text-2xl md:text-3xl font-black text-green-600">{analytics.confirmed}</h2></div>
              <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-gray-100"><div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center mb-2">⏳</div><p className="text-xs font-bold text-gray-400 uppercase">Pending</p><h2 className="text-2xl md:text-3xl font-black text-amber-500">{analytics.pending}</h2></div>
            </>}
          </div>
          {!analytics && <div className="bg-white p-5 rounded-2xl shadow-sm mt-4 capitalize">Welcome {user.name}! Groups: {groups.length} | Assignments: {assignments.length}</div>}
          <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 mt-4 max-w-3xl mx-auto"><h3 className="font-black text-lg mb-3">📈 Group Progress</h3>
            {(groups||[]).length===0 && <p className="text-gray-400 text-sm">Abhi koi group nahi hai. Groups se naya group banao.</p>}
            {(groups||[]).map(g=>{
              const total = g.members.length || 1;
              const done = subs.filter(s=>s.group_id===g.id && s.status==='confirmed').length;
              const pct = Math.min(100, Math.round((done/total)*100));
              return <div key={g.id} className="mb-4 bg-gray-50 p-3 rounded-xl"><div className="flex justify-between text-sm font-semibold"><span>✨ {g.name}</span><span className={pct===100?'text-green-600':'text-indigo-600'}>{pct}%</span></div><p className="text-xs text-gray-400 truncate">{(g.members||[]).join(', ')}</p><div className="bg-gray-200 h-2.5 rounded-full mt-2 overflow-hidden"><div className="bg-gradient-to-r from-green-400 to-emerald-500 h-2.5 rounded-full transition-all" style={{width:pct+'%'}}></div></div>{pct===100 && <span className="inline-block mt-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold">🏆 Completed Badge</span>}</div>
            })}
          </div>
        </div>
      )}
      {view==='groups' && (
        <div className="pt-5 max-w-3xl mx-auto">
          <form onSubmit={createGroup} className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4"><div className="w-11 h-11 bg-violet-100 rounded-xl flex items-center justify-center text-xl">👥</div><h3 className="font-black text-lg">Create New Group</h3><div><label className="text-xs font-bold text-gray-500">GROUP NAME</label><input className={inputCls} placeholder="Jaise - Maths Group A" value={groupForm.name} onChange={e=>setGroupForm({...groupForm,name:e.target.value})} required /></div><div><label className="text-xs font-bold text-gray-500">INVITE EMAILS</label><input className={inputCls} placeholder="abc@gmail.com, xyz@gmail.com" value={groupForm.members} onChange={e=>setGroupForm({...groupForm,members:e.target.value})} /><p className="text-[11px] text-gray-400 mt-1">Comma se alag karke likho</p></div><button className={btnPrimary}>+ Create Group</button></form>
          <div className="space-y-3 mt-4">{(groups||[]).length===0 && <div className="bg-white p-6 rounded-2xl text-center text-gray-400">Koi group nahi hai</div>}{(groups||[]).map(g=><div key={g.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition"><div className="flex justify-between items-start"><div><b className="text-base">{g.name}</b><p className="text-xs bg-gray-100 inline-block px-2 py-0.5 rounded-full mt-1 ml-1">ID: {g.id}</p></div><span className="bg-indigo-50 text-indigo-600 text-xs font-bold px-2 py-1 rounded-full">{(g.members||[]).length} members</span></div><p className="text-sm text-gray-500 mt-2 break-all">{(g.members||[]).join(', ')}</p><button onClick={async()=>{await fetch(`${API}/api/groups/${g.id}/join`,{method:'POST',headers}); alert('Joined Group!'); load();}} className="mt-3 bg-gradient-to-r from-emerald-500 to-green-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow">Join Group (by ID)</button></div>)}</div>
        </div>
      )}
      {view==='assignments' && (
        <div className="pt-5 space-y-4 max-w-3xl mx-auto">
          {user.role==='admin' && <form onSubmit={createAssign} className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 grid md:grid-cols-2 gap-3"><h3 className="font-black text-lg col-span-2 flex items-center gap-2"><span className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">📚</span>{editingId ? 'Edit Assignment (Admin)' : 'Create Assignment (Admin)'}</h3><div><label className="text-xs font-bold text-gray-500">TITLE</label><input className={inputCls} placeholder="Title" value={assignForm.title} onChange={e=>setAssignForm({...assignForm,title:e.target.value})} required /></div><div><label className="text-xs font-bold text-gray-500">DUE DATE</label><input type="date" className={inputCls} value={assignForm.due_date} onChange={e=>setAssignForm({...assignForm,due_date:e.target.value})} /></div><div className="md:col-span-2"><label className="text-xs font-bold text-gray-500">DESCRIPTION</label><input className={inputCls} placeholder="Description" value={assignForm.description} onChange={e=>setAssignForm({...assignForm,description:e.target.value})} /></div><div className="md:col-span-2"><label className="text-xs font-bold text-gray-500">ONEDRIVE LINK</label><input className={inputCls} placeholder="https://onedrive.com/..." value={assignForm.onedrive_link} onChange={e=>setAssignForm({...assignForm,onedrive_link:e.target.value})} /></div><div><label className="text-xs font-bold text-gray-500">ASSIGN TO</label><select className={inputCls} value={assignForm.assigned_to} onChange={e=>setAssignForm({...assignForm,assigned_to:e.target.value})}><option value="all">🌍 All Students</option><option value="group">👥 Specific Group</option></select></div>{assignForm.assigned_to==='group' && <div><label className="text-xs font-bold text-gray-500">SELECT GROUP</label><select className={inputCls} value={assignForm.group_id} onChange={e=>setAssignForm({...assignForm,group_id:e.target.value})}><option value="">Select Group</option>{groups.map(g=><option key={g.id} value={g.id}>{g.name} - {g.id}</option>)}</select></div>}<button className={btnPrimary+" col-span-2"}>{editingId ? '✅ Update Assignment' : '＋ Create Assignment'}</button>{editingId && <button type="button" onClick={()=>{setEditingId(null); setAssignForm({title:'',description:'',due_date:'',onedrive_link:'',assigned_to:'all', group_id:''});}} className="bg-gray-100 py-3 rounded-xl col-span-2 font-semibold">Cancel Edit</button>}</form>}
          {(assignments||[]).map(a=>{
            const myGroup = groups[0];
            const mySub = subs.find(s=>s.assignment_id===a.id && s.user_id===user.id);
            return <div key={a.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition"><div className="flex justify-between gap-2"><b className="text-base md:text-lg">{a.title}</b><span className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-full font-bold shrink-0 h-fit">Due: {a.due_date?.slice(0,10)}</span></div><p className="text-gray-500 text-sm mt-1">{a.description}</p><p className="text-xs text-gray-400 mt-1">Assigned to: {a.assigned_to==='group' ? `Group ${a.group_id}` : 'All Students'}</p><a href={a.onedrive_link} target="_blank" className="inline-block mt-2 text-indigo-600 underline text-sm font-medium">🔗 Open OneDrive Submission Link</a><div className="mt-4">
              {user.role==='student' && !mySub && <button onClick={()=>submitStep1(a.id, myGroup?.id||1)} className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-2.5 rounded-full font-bold shadow">Yes, I have submitted →</button>}
              {user.role==='student' && mySub?.status==='pending' && confirmId===a.id && <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-sm">Kya pakka submit kar diya? <button onClick={()=>submitStep2(a.id, myGroup?.id||1)} className="bg-green-600 text-white px-4 py-2 rounded-full ml-2 font-bold">✅ Confirm</button></div>}
              {user.role==='student' && mySub?.status==='pending' && confirmId!==a.id && <span className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full text-sm font-bold">⏳ Pending Verification</span>}
              {user.role==='student' && mySub?.status==='confirmed' && <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-sm font-bold">✅ Confirmed 🎉</span>}
              {user.role==='admin' && <div><p className="text-sm mt-2 font-medium">Submissions: {subs.filter(s=>s.assignment_id===a.id).length} | Confirmed: {subs.filter(s=>s.assignment_id===a.id && s.status==='confirmed').length}</p><button onClick={()=>startEdit(a)} className="mt-2 bg-amber-400 hover:bg-amber-500 text-black px-4 py-2 rounded-full text-sm font-bold">✏️ Edit Assignment</button><div className="mt-3 text-sm bg-gray-50 p-3 rounded-xl"><b>Group-wise / Student-wise:</b>{subs.filter(s=>s.assignment_id===a.id).length===0 ? <p className="text-gray-400">No submissions yet</p> : subs.filter(s=>s.assignment_id===a.id).map(s=><p key={s.id} className="mt-1">👤 {s.user_name} - Group {s.group_id} - <span className={s.status==='confirmed'?'text-green-600 font-bold':'text-amber-600 font-bold'}>{s.status}</span></p>)}</div></div>}
            </div></div>
          })}
          {(assignments||[]).length===0 && <div className="bg-white p-8 rounded-2xl text-center text-gray-400">📭 Abhi koi assignment nahi hai</div>}
        </div>
      )}
      </div>
    </div>
  );
}