const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const db = new Database('shop.db');
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT DEFAULT 'customer');
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, name TEXT NOT NULL, description TEXT, category TEXT, price REAL NOT NULL, image TEXT, stock INTEGER DEFAULT 20);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, total REAL NOT NULL, status TEXT DEFAULT 'Placed', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, product_id INTEGER NOT NULL, name TEXT NOT NULL, price REAL NOT NULL, quantity INTEGER NOT NULL);
`);
const count = db.prepare('SELECT COUNT(*) n FROM products').get().n;
if (!count) {
  const seed = [
    ['Classic Sneakers','Everyday comfort with a clean look.','Fashion',2499,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700',18],
    ['Wireless Headphones','Immersive sound and all-day comfort.','Electronics',3999,'https://images.unsplash.com/photo-150 ಸಮ',12],
    ['Smart Watch','Track activity, notifications and more.','Electronics',5499,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700',15],
    ['Everyday Backpack','A durable backpack for work and travel.','Accessories',1799,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700',25],
    ['Ceramic Coffee Mug','Minimal ceramic mug for your daily brew.','Home',499,'https://images.unsplash.com/photo-1514228742587-6b1558f?w=700',30],
    ['Sunglasses','A lightweight frame for sunny days.','Fashion',1299,'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700',20],
    ['Desk Lamp','Warm adjustable lighting for your desk.','Home',1499,'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700',10],
    ['Bluetooth Speaker','Portable audio for every occasion.','Electronics',2299,'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700',14]
  ];
  const ins = db.prepare('INSERT INTO products(name,description,category,price,image,stock) VALUES(?,?,?,?,?,?)');
  for (const p of seed) {
    ins.run(...p);
  }
}
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'change-this-session-secret-before-deploying',
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 7*24*60*60*1000 }
}));
app.use(express.static(path.join(__dirname, 'public')));
const safeUser = u => u ? ({id:u.id,name:u.name,email:u.email,role:u.role}) : null;
const auth = (req,res,next) => req.session.user ? next() : res.status(401).json({error:'Please log in first.'});
const admin = (req,res,next) => req.session.user?.role === 'admin' ? next() : res.status(403).json({error:'Admin access required.'});

app.post('/api/register', (req,res) => {
  const {name,email,password} = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 8)
    return res.status(400).json({error:'Enter your name, email and a password of at least 8 characters.'});
  try {
    const hash = bcrypt.hashSync(password, 12);
    const result = db.prepare('INSERT INTO users(name,email,password) VALUES(?,?,?)').run(name.trim(),email.trim().toLowerCase(),hash);
    req.session.user = safeUser(db.prepare('SELECT * FROM users WHERE id=?').get(result.lastInsertRowid));
    res.json({user:req.session.user});
  } catch { res.status(409).json({error:'An account with this email already exists.'}); }
});
app.post('/api/login', (req,res) => {
  const {email,password} = req.body || {};
  const u = db.prepare('SELECT * FROM users WHERE email=?').get((email||'').trim().toLowerCase());
  if (!u || !bcrypt.compareSync(password||'',u.password)) return res.status(401).json({error:'Invalid email or password.'});
  req.session.user = safeUser(u); res.json({user:req.session.user});
});
app.post('/api/logout',(req,res)=>req.session.destroy(()=>res.json({ok:true})));
app.get('/api/me',(req,res)=>res.json({user:req.session.user||null}));
app.get('/api/products',(req,res)=>{
  const {q='',category='all',sort='featured'}=req.query;
  let sql='SELECT * FROM products WHERE (name LIKE ? OR description LIKE ? OR category LIKE ?)';
  const args=[`%${q}%`,`%${q}%`,`%${q}%`];
  if(category!=='all'){sql+=' AND category=?';args.push(category);}
  sql += sort==='low'?' ORDER BY price ASC':sort==='high'?' ORDER BY price DESC':sort==='name'?' ORDER BY name ASC':' ORDER BY id DESC';
  res.json({products:db.prepare(sql).all(...args),categories:db.prepare('SELECT DISTINCT category FROM products ORDER BY category').all().map(x=>x.category)});
});
app.get('/api/products/:id',(req,res)=>{
  const p=db.prepare('SELECT * FROM products WHERE id=?').get(req.params.id);
  p?res.json({product:p}):res.status(404).json({error:'Product not found.'});
});
app.post('/api/orders',auth,(req,res)=>{
  const items=Array.isArray(req.body.items)?req.body.items:[];
  if(!items.length)return res.status(400).json({error:'Your cart is empty.'});
  let total=0, normalized=[];
  for(const item of items){
    const p=db.prepare('SELECT * FROM products WHERE id=?').get(Number(item.id));
    const qty=Math.max(1,Math.min(20,Number(item.quantity)||1));
    if(!p || p.stock<qty)return res.status(400).json({error:`Insufficient stock for ${p?.name||'a product'}.`});
    total+=p.price*qty; normalized.push({...p,quantity:qty});
  }
  const create=db.transaction(()=>{
    const order=db.prepare('INSERT INTO orders(user_id,total) VALUES(?,?)').run(req.session.user.id,total);
    const add=db.prepare('INSERT INTO order_items(order_id,product_id,name,price,quantity) VALUES(?,?,?,?,?)');
    const stock=db.prepare('UPDATE products SET stock=stock-? WHERE id=?');
    normalized.forEach(p=>{add.run(order.lastInsertRowid,p.id,p.name,p.price,p.quantity);stock.run(p.quantity,p.id);});
    return order.lastInsertRowid;
  });
  res.json({orderId:create(),total});
});
app.get('/api/orders',auth,(req,res)=>{
  const orders=db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC').all(req.session.user.id);
  const items=db.prepare('SELECT * FROM order_items WHERE order_id=?');
  res.json({orders:orders.map(o=>({...o,items:items.all(o.id)}))});
});
app.post('/api/admin/products',auth,admin,(req,res)=>{
  const {name,description,category,price,image,stock}=req.body||{};
  if(!name||!category||!(Number(price)>0))return res.status(400).json({error:'Name, category and a valid price are required.'});
  const r=db.prepare('INSERT INTO products(name,description,category,price,image,stock) VALUES(?,?,?,?,?,?)')
    .run(name,description||'',category,Number(price),image||'',Math.max(0,Number(stock)||0));
  res.json({id:r.lastInsertRowid});
});
app.delete('/api/admin/products/:id',auth,admin,(req,res)=>{
  db.prepare('DELETE FROM products WHERE id=?').run(req.params.id);res.json({ok:true});
});
// One-time local demo admin: admin@shopease.local / Admin123! (change/remove before public deployment).
if(!db.prepare('SELECT id FROM users WHERE email=?').get('admin@shopease.local')){
  db.prepare('INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)')
    .run('Shop Admin','admin@shopease.local',bcrypt.hashSync('Admin123!',12),'admin');
}
const PORT=process.env.PORT||3000;
app.listen(PORT,()=>console.log(`ShopEase running at http://localhost:${PORT}`));
