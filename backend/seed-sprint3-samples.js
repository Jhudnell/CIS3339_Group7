const { createHash } = require('node:crypto');
const mongoose = require('mongoose');
const { orgs, clients, services, events } = require('./models/models');

// Stable per-organization keys let staff rename or edit the samples between runs.
function sampleId(org, key) {
  const digest = createHash('sha256').update(`sprint3:${org}:${key}`).digest();
  return new mongoose.Types.ObjectId(digest.subarray(0, 12));
}

async function seedSamples(org) {
  let inserted = 0;
  async function ensure(model, record) {
    const result = await model.updateOne(
      { _id: record._id },
      { $setOnInsert: record },
      { upsert: true, runValidators: true }
    );
    inserted += result.upsertedCount;
  }

  await ensure(orgs, { _id: org, name: 'Community Center' });

  const alex = sampleId(org, 'client-1');
  const jordan = sampleId(org, 'client-2');
  for (const [_id, firstName, lastName, primary, zip] of [
    [alex, 'Alex', 'Rivera', '7135550101', '77004'],
    [jordan, 'Jordan', 'Lee', '7135550102', '77008']
  ]) {
    await ensure(clients, {
      _id, firstName, lastName, orgs: [org],
      phoneNumber: { primary }, address: { city: 'Houston', zip }
    });
  }

  const pantry = sampleId(org, 'service-1');
  const career = sampleId(org, 'service-2');
  for (const [_id, name, description] of [
    [pantry, 'Food Pantry', 'Grocery assistance for local households'],
    [career, 'Career Support', 'Job search and resume assistance']
  ]) {
    await ensure(services, { _id, org, name, description, status: 'Active' });
  }

  const today = new Date();
  for (const [key, name, service, attendees, days] of [
    ['event-1', 'Community Pantry Day', pantry, [alex], -1],
    ['event-2', 'Resume Workshop', career, [], 7]
  ]) {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + days);
    await ensure(events, {
      _id: sampleId(org, key), org, name, date, services: [service], attendees,
      address: { city: 'Houston', zip: '77004' }
    });
  }

  console.log(`Samples ready for ${org}: 1 organization, 2 clients, 2 services, 2 events (${inserted} inserted).`);
}

module.exports = { seedSamples, sampleId };
