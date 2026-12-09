require('dotenv').config();

const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const { Student, Team } = require('./models');

const examples = [
  { name: 'Maya Patel', email: 'maya.demo@sidebyside.example', course: 'Computer Science', year: 3, skills: ['React Native', 'UI design', 'Figma'], lookingFor: 'A frontend partner' },
  { name: 'Aarav Shah', email: 'aarav.demo@sidebyside.example', course: 'Information Systems', year: 2, skills: ['Python', 'Data science', 'SQL'], lookingFor: 'A data science team' },
  { name: 'Leah Williams', email: 'leah.demo@sidebyside.example', course: 'Product Design', year: 3, skills: ['Product design', 'Research', 'Figma'], lookingFor: 'A project with purpose' },
  { name: 'Noah Kim', email: 'noah.demo@sidebyside.example', course: 'Computer Science', year: 1, skills: ['JavaScript', 'Node.js', 'APIs'], lookingFor: 'A hackathon team' },
];

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env before seeding.');
  await mongoose.connect(process.env.MONGODB_URI);
  const students = [];
  for (const example of examples) {
    const student = await Student.findOneAndUpdate(
      { email: example.email },
      { $setOnInsert: { ...example, passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12) } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    students.push(student);
  }

  const teamExamples = [
    { title: 'Campus food map', detail: 'Helping students find good food nearby.', roles: ['UX designer', 'React Native'], maxMembers: 5 },
    { title: 'Small Steps Climate', detail: 'A simple way to make greener choices.', roles: ['Data science', 'Illustrator'], maxMembers: 4 },
    { title: 'Study Circle', detail: 'Build a calmer, more useful study planner.', roles: ['Frontend', 'Product design'], maxMembers: 6 },
  ];
  for (const [index, team] of teamExamples.entries()) {
    await Team.findOneAndUpdate(
      { title: team.title },
      { $setOnInsert: { ...team, createdBy: students[index % students.length]._id, members: [students[index % students.length]._id] } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  }
  console.log('Added four sample student profiles and three sample teams.');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exit(1);
});
