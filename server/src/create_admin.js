require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/user.model');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/memoryverse');
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const full_name = process.env.ADMIN_NAME || 'MemoryVerse Admin';
    if (!email || !password) throw new Error('Hãy đặt ADMIN_EMAIL và ADMIN_PASSWORD trong .env');
    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.findOneAndUpdate({ email: email.toLowerCase() }, { email: email.toLowerCase(), password_hash, full_name, role: 'admin' }, { upsert: true, new: true, setDefaultsOnInsert: true });
    console.log(`Admin ready: ${user.email}`);
  } catch (e) { console.error(e.message); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
