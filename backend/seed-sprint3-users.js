require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { users } = require('./models/models');

const { seedSamples, sampleId } = require('./seed-sprint3-samples');

async function initialize() {
  const withSamples = process.argv.includes('--with-samples');
  const { MONGO_URL, ORG_ID } = process.env;
  if (!MONGO_URL || !/^[a-f0-9]{24}$/i.test(ORG_ID || '')) {
    throw new Error('Set MONGO_URL and a 24-digit hexadecimal ORG_ID in backend/.env.');
  }

  if (withSamples && !process.env.JWT_SECRET?.trim()) {
    throw new Error('Set JWT_SECRET in backend/.env so the demo accounts can log in.');
  }

  await mongoose.connect(MONGO_URL);
  const org = new mongoose.Types.ObjectId(ORG_ID);
  const accounts = [
    { username: 'admin', password: 'admin', role: 'editor' },
    { username: 'user', password: 'user', role: 'viewer' }
  ];

  for (const { username, password, role } of accounts) {
    const existing = await users.findOne({ username, org }).select('password role').lean();
    if (existing && existing.role === role && await bcrypt.compare(password, existing.password)) {
      console.log(`Ready: ${username} (${role})`);
      continue;
    }

    await users.updateOne(
      { _id: existing?._id || sampleId(org, `account-${username}`), username, org },
      {
        $set: { password: await bcrypt.hash(password, 12), role }
      },
      { upsert: true, runValidators: true }
    );
    console.log(`Ready: ${username} (${role})`);
  }
  if (withSamples) await seedSamples(org);
}

initialize()
  .finally(() => mongoose.disconnect())
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
