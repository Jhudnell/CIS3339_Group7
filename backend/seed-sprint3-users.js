require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { users } = require('./models/models');

async function seedUsers() {
  const { MONGO_URL, ORG_ID } = process.env;
  if (!MONGO_URL || !/^[a-f0-9]{24}$/i.test(ORG_ID || '')) {
    throw new Error('Set MONGO_URL and a 24-digit hexadecimal ORG_ID in backend/.env.');
  }

  await mongoose.connect(MONGO_URL);
  const org = new mongoose.Types.ObjectId(ORG_ID);
  const accounts = [
    { username: 'admin', password: 'admin', role: 'editor' },
    { username: 'user', password: 'user', role: 'viewer' }
  ];

  for (const { username, password, role } of accounts) {
    await users.updateOne(
      { username, org },
      {
        $set: { password: await bcrypt.hash(password, 12), role },
        $setOnInsert: { _id: new mongoose.Types.ObjectId() }
      },
      { upsert: true, runValidators: true }
    );
    console.log(`Ready: ${username} (${role})`);
  }
}

seedUsers()
  .finally(() => mongoose.disconnect())
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
