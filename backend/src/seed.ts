import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User';
import Organization from './models/Organization';
import Lead from './models/Lead';
import Customer from './models/Customer';
import Deal from './models/Deal';
import Activity from './models/Activity';
import Task from './models/Task';

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI as string);
  console.log('Connected to MongoDB');

  // Clean existing demo data
  await Promise.all([User.deleteMany({}), Organization.deleteMany({}), Lead.deleteMany({}), Customer.deleteMany({}), Deal.deleteMany({}), Activity.deleteMany({}), Task.deleteMany({})]);

  // Create org
  const org = await Organization.create({
    name: 'Demo Company', slug: 'demo-company',
    plan: 'pro', createdBy: new mongoose.Types.ObjectId(),
    settings: { currency: 'USD', timezone: 'UTC', dateFormat: 'MM/DD/YYYY', fiscalYearStart: 1 },
  });

  // Create users
  const admin = await User.create({ name: 'Alex Johnson', email: 'admin@demo.com', password: 'password123', role: 'org_admin', organization: org._id, isEmailVerified: true });
  const manager = await User.create({ name: 'Sarah Miller', email: 'manager@demo.com', password: 'password123', role: 'sales_manager', organization: org._id, isEmailVerified: true });
  const rep = await User.create({ name: 'Mike Chen', email: 'rep@demo.com', password: 'password123', role: 'sales_rep', organization: org._id, isEmailVerified: true });
  org.createdBy = admin._id;
  await org.save();

  // Create leads
  const leadData = [
    { firstName: 'Emma', lastName: 'Wilson', email: 'emma@techcorp.com', company: 'TechCorp', jobTitle: 'CTO', source: 'website', status: 'qualified', score: 82, scoreLabel: 'hot', dealValue: 45000 },
    { firstName: 'James', lastName: 'Brown', email: 'james@startup.io', company: 'Startup IO', jobTitle: 'CEO', source: 'referral', status: 'proposal', score: 75, scoreLabel: 'warm', dealValue: 28000 },
    { firstName: 'Sofia', lastName: 'Martinez', email: 'sofia@enterprise.com', company: 'Enterprise LLC', jobTitle: 'VP Sales', source: 'social', status: 'negotiation', score: 91, scoreLabel: 'hot', dealValue: 120000 },
    { firstName: 'Liam', lastName: 'Taylor', email: 'liam@smb.co', company: 'SMB Solutions', jobTitle: 'Founder', source: 'cold_call', status: 'contacted', score: 45, scoreLabel: 'warm', dealValue: 8000 },
    { firstName: 'Olivia', lastName: 'Davis', email: 'olivia@retail.com', company: 'Retail Plus', jobTitle: 'Marketing Dir', source: 'event', status: 'new', score: 30, scoreLabel: 'cold', dealValue: 15000 },
    { firstName: 'Noah', lastName: 'Garcia', email: 'noah@finance.net', company: 'Finance Net', jobTitle: 'CFO', source: 'website', status: 'won', score: 95, scoreLabel: 'hot', dealValue: 85000 },
    { firstName: 'Ava', lastName: 'Rodriguez', email: 'ava@health.org', company: 'HealthTech', jobTitle: 'COO', source: 'referral', status: 'lost', score: 20, scoreLabel: 'cold', dealValue: 30000 },
    { firstName: 'William', lastName: 'Lee', email: 'william@cloud.io', company: 'CloudBase', jobTitle: 'Head of IT', source: 'website', status: 'qualified', score: 68, scoreLabel: 'warm', dealValue: 52000 },
  ];

  const leads = await Lead.insertMany(
    leadData.map(l => ({ ...l, organization: org._id, createdBy: admin._id, assignedTo: rep._id, sentiment: 'neutral', tags: [] }))
  );

  // Create customers
  const customers = await Customer.insertMany([
    { firstName: 'Robert', lastName: 'Scott', email: 'robert@acme.com', company: 'Acme Corp', jobTitle: 'CEO', organization: org._id, createdBy: admin._id, assignedTo: rep._id, lifetimeValue: 250000, totalRevenue: 250000, churnRisk: 'low', notes: 'Long-term customer, very happy', tags: ['enterprise', 'vip'] },
    { firstName: 'Jennifer', lastName: 'Walsh', email: 'jen@bigco.com', company: 'Big Co', jobTitle: 'Director', organization: org._id, createdBy: admin._id, assignedTo: rep._id, lifetimeValue: 85000, totalRevenue: 85000, churnRisk: 'medium', tags: ['mid-market'] },
    { firstName: 'David', lastName: 'Kim', email: 'david@techstart.com', company: 'TechStart', jobTitle: 'CTO', organization: org._id, createdBy: admin._id, assignedTo: manager._id, lifetimeValue: 42000, totalRevenue: 42000, churnRisk: 'low', tags: ['startup'] },
  ]);

  // Create deals
  const now = new Date();
  const addDays = (n: number) => new Date(now.getTime() + n * 86400000);
  const subDays = (n: number) => new Date(now.getTime() - n * 86400000);

  const deals = await Deal.insertMany([
    { title: 'Enterprise License – TechCorp', value: 120000, stage: 'negotiation', probability: 70, organization: org._id, createdBy: admin._id, assignedTo: rep._id, expectedCloseDate: addDays(14), pipeline: 'default' },
    { title: 'Pro Plan – Startup IO', value: 28000, stage: 'proposal', probability: 50, organization: org._id, createdBy: admin._id, assignedTo: rep._id, expectedCloseDate: addDays(21), pipeline: 'default' },
    { title: 'Annual Contract – CloudBase', value: 52000, stage: 'qualified', probability: 30, organization: org._id, createdBy: admin._id, assignedTo: manager._id, expectedCloseDate: addDays(30), pipeline: 'default' },
    { title: 'Q4 Expansion – Acme Corp', value: 75000, stage: 'closed_won', probability: 100, organization: org._id, createdBy: admin._id, assignedTo: rep._id, actualCloseDate: subDays(5), pipeline: 'default' },
    { title: 'SMB Bundle – SMB Solutions', value: 8000, stage: 'prospect', probability: 10, organization: org._id, createdBy: admin._id, assignedTo: rep._id, expectedCloseDate: addDays(45), pipeline: 'default' },
  ]);

  // Create activities
  await Activity.insertMany([
    { organization: org._id, type: 'call', subject: 'Discovery call with Emma Wilson', description: 'Discussed pain points and product fit', relatedTo: { model: 'Lead', id: leads[0]._id }, performedBy: rep._id, completedAt: subDays(2), duration: 30 },
    { organization: org._id, type: 'email', subject: 'Sent proposal to James Brown', relatedTo: { model: 'Lead', id: leads[1]._id }, performedBy: rep._id, completedAt: subDays(1) },
    { organization: org._id, type: 'meeting', subject: 'Product demo – Sofia Martinez', description: 'Full platform walkthrough, very positive reaction', relatedTo: { model: 'Lead', id: leads[2]._id }, performedBy: manager._id, completedAt: subDays(3), duration: 60 },
    { organization: org._id, type: 'note', subject: 'Contract terms agreed', relatedTo: { model: 'Deal', id: deals[0]._id }, performedBy: rep._id },
    { organization: org._id, type: 'status_change', subject: 'Deal moved to Negotiation', relatedTo: { model: 'Deal', id: deals[0]._id }, performedBy: admin._id },
    { organization: org._id, type: 'call', subject: 'Quarterly check-in – Robert Scott', relatedTo: { model: 'Customer', id: customers[0]._id }, performedBy: manager._id, completedAt: subDays(7), duration: 20 },
  ]);

  // Create tasks
  await Task.insertMany([
    { title: 'Follow up on proposal', description: 'Send revised pricing to James', priority: 'high', status: 'pending', organization: org._id, assignedTo: rep._id, createdBy: admin._id, dueDate: addDays(1) },
    { title: 'Prepare Q4 business review', priority: 'medium', status: 'in_progress', organization: org._id, assignedTo: manager._id, createdBy: admin._id, dueDate: addDays(3) },
    { title: 'Update CRM with call notes', priority: 'low', status: 'completed', organization: org._id, assignedTo: rep._id, createdBy: rep._id, completedAt: subDays(1) },
    { title: 'Send contract to Sofia Martinez', priority: 'urgent', status: 'pending', organization: org._id, assignedTo: rep._id, createdBy: manager._id, dueDate: subDays(1) },
    { title: 'Schedule onboarding for Acme Corp', priority: 'high', status: 'pending', organization: org._id, assignedTo: manager._id, createdBy: admin._id, dueDate: addDays(5) },
  ]);

  console.log('✅ Seed complete!');
  console.log('Login: admin@demo.com / password123');
  await mongoose.disconnect();
}

seed().catch(e => { console.error(e); process.exit(1); });
