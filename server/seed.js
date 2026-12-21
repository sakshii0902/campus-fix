// Fills the database with sample issues for demos and screenshots.
// WARNING: this deletes all existing issues first.
require('dotenv').config();
const mongoose = require('mongoose');
const { Issue } = require('./models/Issue');

const day = 24 * 60 * 60 * 1000;
const ago = (days) => new Date(Date.now() - days * day);

const samples = [
  { title: 'Water leakage in corridor', description: 'Water drips from the ceiling near room 204 every morning.', category: 'water', location: 'Hostel Block B, Floor 2', priority: 'high', reportedBy: 'Aarav', status: 'in-progress', timeline: [{ status: 'open', note: 'Issue reported', at: ago(4) }, { status: 'in-progress', note: 'Plumber assigned', at: ago(2) }] },
  { title: 'Wi-Fi not working in library', description: 'No connection on the second floor since Monday.', category: 'wifi', location: 'Central Library, 2nd floor', priority: 'high', reportedBy: 'Meera', status: 'open', timeline: [{ status: 'open', note: 'Issue reported', at: ago(1) }] },
  { title: 'Broken fan in classroom', description: 'The ceiling fan in room 310 makes noise and does not rotate.', category: 'classroom', location: 'Academic Block, Room 310', priority: 'medium', reportedBy: 'Rohan', status: 'resolved', timeline: [{ status: 'open', note: 'Issue reported', at: ago(7) }, { status: 'in-progress', note: 'Electrician informed', at: ago(5) }, { status: 'resolved', note: 'Fan replaced', at: ago(3) }] },
  { title: 'Power cuts every evening', description: 'Electricity goes off between 7 and 8 PM in the hostel wing.', category: 'electricity', location: 'Hostel Block A', priority: 'high', reportedBy: 'Isha', status: 'open', timeline: [{ status: 'open', note: 'Issue reported', at: ago(2) }] },
  { title: 'Mess table broken', description: 'One of the dining tables is broken and unsafe to use.', category: 'hostel', location: 'Boys Hostel Mess', priority: 'low', reportedBy: 'Kabir', status: 'in-progress', timeline: [{ status: 'open', note: 'Issue reported', at: ago(6) }, { status: 'in-progress', note: 'Carpenter scheduled', at: ago(1) }] },
  { title: 'Projector not turning on', description: 'Projector in seminar hall does not power on.', category: 'classroom', location: 'Seminar Hall', priority: 'medium', reportedBy: 'Neha', status: 'resolved', timeline: [{ status: 'open', note: 'Issue reported', at: ago(9) }, { status: 'resolved', note: 'Cable replaced', at: ago(8) }] },
  { title: 'No hot water in bathrooms', description: 'Geyser is not working on the third floor.', category: 'water', location: 'Girls Hostel, Floor 3', priority: 'medium', reportedBy: 'Sana', status: 'open', timeline: [{ status: 'open', note: 'Issue reported', at: ago(1) }] },
  { title: 'Street light out near gate', description: 'The light near the main gate has been off for a week.', category: 'electricity', location: 'Main Gate', priority: 'medium', reportedBy: 'Dev', status: 'open', timeline: [{ status: 'open', note: 'Issue reported', at: ago(3) }] },
  { title: 'Water cooler leaking', description: 'The water cooler on the ground floor leaks onto the floor.', category: 'water', location: 'Academic Block, Ground floor', priority: 'low', reportedBy: 'Tara', status: 'resolved', timeline: [{ status: 'open', note: 'Issue reported', at: ago(10) }, { status: 'resolved', note: 'Pipe fixed', at: ago(7) }] },
  { title: 'Slow internet in hostel', description: 'Speeds drop below 1 Mbps in the evening.', category: 'wifi', location: 'Hostel Block C', priority: 'medium', reportedBy: 'Yash', status: 'in-progress', timeline: [{ status: 'open', note: 'Issue reported', at: ago(5) }, { status: 'in-progress', note: 'Network team checking router', at: ago(3) }] },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Issue.deleteMany({});
    await Issue.insertMany(samples);
    console.log(`Seeded ${samples.length} issues`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
})();
