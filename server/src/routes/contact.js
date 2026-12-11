import { Router } from 'express';
import { pool } from '../db.js';
const router=Router();
router.post('/',async(req,res,next)=>{try{const name=String(req.body.name||'').trim();const email=String(req.body.email||'').trim().toLowerCase();const subject=String(req.body.subject||'').trim();const message=String(req.body.message||'').trim();if(name.length<2||name.length>100||!/^\S+@\S+\.\S+$/.test(email)||subject.length<2||subject.length>180||message.length<10||message.length>5000)return res.status(400).json({message:'Please provide a valid name, email, subject, and message (10–5000 characters).'});await pool.query('INSERT INTO contact_messages(name,email,subject,message) VALUES($1,$2,$3,$4)',[name,email,subject,message]);res.status(201).json({message:'Message received. Thank you for contacting us.'});}catch(e){next(e);}});
export default router;
