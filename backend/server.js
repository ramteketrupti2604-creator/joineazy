const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'joineazy_secret_123';
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'db.json');

// ---------- PERSISTENCE - DB.JSON ME SAVE ----------
function loadDB(){
  try{
    if(fs.existsSync(DB_FILE)){
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      return data;
    }
  }catch(e){ console.log('DB load error, fresh start'); }
  return null;
}
function saveDB(){
  try{
    fs.writeFileSync(DB_FILE, JSON.stringify({users, groups, assignments, submissions, nextId}, null, 2));
  }catch(e){ console.log('DB save error', e.message); }
}

let saved = loadDB();
let users = saved?.users || [{id:1, name:'Admin', email:'admin@joineazy.com', password: bcrypt.hashSync('admin123',10), role:'admin'}];
let groups = saved?.groups || [];
let assignments = saved?.assignments || [];
let submissions = saved?.submissions || [];
let nextId = saved?.nextId || 100;

function auth(req,res,next){
  const token = req.headers.authorization?.split(' ')[1];
  if(!token) return res.status(401).json({msg:'No token'});
  try{ req.user = jwt.verify(token, JWT_SECRET); next(); } catch(e){ res.status(401).json({msg:'Invalid'}); }
}

app.post('/api/auth/register', async(req,res)=>{
  try{
    const {name,email,password,role} = req.body;
    if(!name || !email || !password) return res.status(400).json({msg:'Name, Email, Password sab bharo'});
    if(users.find(u=>u.email===email)) return res.status(400).json({msg:'Email already exists'});
    const hash = await bcrypt.hash(password,10);
    const user = {id: nextId++, name, email, password: hash, role: role||'student'};
    users.push(user);
    saveDB();
    const out = {id:user.id, name:user.name, email:user.email, role:user.role};
    res.json({token: jwt.sign(out, JWT_SECRET), user: out});
  }catch(e){ console.log('Register error', e.message); res.status(500).json({msg:'Register failed: '+e.message}); }
});

app.post('/api/auth/login', async(req,res)=>{
  try{
    const {email,password} = req.body;
    const u = users.find(x=>x.email===email);
    if(!u) return res.status(400).json({msg:'User not found'});
    const ok = await bcrypt.compare(password, u.password);
    if(!ok) return res.status(400).json({msg:'Wrong password'});
    const out = {id:u.id, name:u.name, email:u.email, role:u.role};
    res.json({token: jwt.sign(out, JWT_SECRET), user: out});
  }catch(e){ console.log('Login error', e.message); res.status(500).json({msg:'Login failed'}); }
});

app.get('/api/groups', auth, (req,res)=>res.json(groups));
app.post('/api/groups', auth, (req,res)=>{
  const {name, members} = req.body;
  const g = {id: nextId++, name, created_by: req.user.id, members: [...new Set([req.user.email, ...(members||[])])]};
  groups.push(g); saveDB(); res.json(g);
});
app.post('/api/groups/:id/join', auth, (req,res)=>{
  const g = groups.find(x=>x.id==req.params.id);
  if(!g) return res.status(404).json({msg:'Not found'});
  if(!g.members.includes(req.user.email)) g.members.push(req.user.email);
  saveDB();
  res.json({msg:'Joined'});
});

app.get('/api/assignments', auth, (req,res)=>res.json(assignments));
app.post('/api/assignments', auth, (req,res)=>{
  if(req.user.role!=='admin') return res.status(403).json({msg:'Only admin'});
  const a = {id: nextId++, ...req.body, created_by: req.user.id, created_at: new Date()};
  assignments.push(a); saveDB(); res.json(a);
});

// --- NAYA CODE - EDIT ASSIGNMENT ---
app.put('/api/assignments/:id', auth, (req,res)=>{
  if(req.user.role!=='admin') return res.status(403).json({msg:'Only admin'});
  const a = assignments.find(x=>x.id==req.params.id);
  if(!a) return res.status(404).json({msg:'Not found'});
  Object.assign(a, req.body);
  saveDB();
  res.json(a);
});

app.get('/api/submissions', auth, (req,res)=>res.json(submissions));
app.post('/api/submissions', auth, (req,res)=>{
  const {assignment_id, group_id} = req.body;
  let s = submissions.find(x=>x.assignment_id==assignment_id && x.group_id==group_id && x.user_id==req.user.id);
  if(!s){ s={id:nextId++, assignment_id, group_id, user_id:req.user.id, user_name:req.user.name, status:'pending'}; submissions.push(s); saveDB(); }
  res.json(s);
});
app.put('/api/submissions/confirm', auth, (req,res)=>{
  const {assignment_id, group_id} = req.body;
  const s = submissions.find(x=>x.assignment_id==assignment_id && x.group_id==group_id && x.user_id==req.user.id);
  if(s){ s.status='confirmed'; s.confirmed_at=new Date(); saveDB(); }
  res.json(s);
});

app.get('/api/analytics', auth, (req,res)=>{
  res.json({totalAssignments: assignments.length, totalGroups: groups.length, totalStudents: users.filter(u=>u.role==='student').length, confirmed: submissions.filter(s=>s.status==='confirmed').length, pending: submissions.filter(s=>s.status==='pending').length});
});

app.get('/', (req,res)=>res.send('Joineazy Backend Running'));
app.listen(PORT, ()=>console.log('Server on '+PORT));