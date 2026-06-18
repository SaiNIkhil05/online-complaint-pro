const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Database connected');
};

const seedData = async () => {
  await connectDB();

  console.log('🗑️  Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Complaint.deleteMany({}),
    Comment.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  console.log('👤 Creating users...');

  // Admin
  const admin = await User.create({
    name: 'System Administrator',
    email: 'admin@complaintpro.com',
    password: 'Admin@123',
    role: 'admin',
    department: 'All',
    phone: '+1-555-0100',
    isActive: true,
  });

  // Agents
  const agents = await User.create([
    {
      name: 'Sarah Mitchell',
      email: 'sarah@complaintpro.com',
      password: 'Agent@123',
      role: 'agent',
      department: 'Technical',
      phone: '+1-555-0201',
      isActive: true,
    },
    {
      name: 'James Rodriguez',
      email: 'james@complaintpro.com',
      password: 'Agent@123',
      role: 'agent',
      department: 'Billing',
      phone: '+1-555-0202',
      isActive: true,
    },
    {
      name: 'Priya Sharma',
      email: 'priya@complaintpro.com',
      password: 'Agent@123',
      role: 'agent',
      department: 'Service',
      phone: '+1-555-0203',
      isActive: true,
    },
    {
      name: 'David Chen',
      email: 'david@complaintpro.com',
      password: 'Agent@123',
      role: 'agent',
      department: 'All',
      phone: '+1-555-0204',
      isActive: true,
    },
  ]);

  // Users
  const users = await User.create([
    {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'User@123',
      role: 'user',
      phone: '+1-555-0301',
    },
    {
      name: 'Bob Smith',
      email: 'bob@example.com',
      password: 'User@123',
      role: 'user',
      phone: '+1-555-0302',
    },
    {
      name: 'Carol White',
      email: 'carol@example.com',
      password: 'User@123',
      role: 'user',
      phone: '+1-555-0303',
    },
    {
      name: 'Daniel Brown',
      email: 'daniel@example.com',
      password: 'User@123',
      role: 'user',
      phone: '+1-555-0304',
    },
    {
      name: 'Emma Davis',
      email: 'emma@example.com',
      password: 'User@123',
      role: 'user',
      phone: '+1-555-0305',
    },
  ]);

  console.log('📋 Creating complaints...');

  const complaintsData = [
    {
      title: 'Website login page crashes on mobile devices',
      description:
        'The login page of your website keeps crashing whenever I try to access it on my iPhone 14. The page loads for a second then goes blank. I have tried clearing cache and using different browsers but the issue persists.',
      category: 'Technical',
      priority: 'High',
      status: 'InProgress',
      submittedBy: users[0]._id,
      assignedTo: agents[0]._id,
    },
    {
      title: 'Incorrect billing amount on last invoice',
      description:
        'I was charged $249.99 instead of the agreed $149.99 on my November invoice. I have attached the original contract showing the correct amount. Please review and issue a refund for the difference.',
      category: 'Billing',
      priority: 'High',
      status: 'Open',
      submittedBy: users[1]._id,
      assignedTo: agents[1]._id,
    },
    {
      title: 'Customer service representative was rude',
      description:
        'During my call on December 5th, the representative named John was extremely dismissive and hung up while I was still speaking. This is unacceptable behavior and I request a formal investigation.',
      category: 'Service',
      priority: 'Medium',
      status: 'Resolved',
      submittedBy: users[2]._id,
      assignedTo: agents[2]._id,
    },
    {
      title: 'Product delivered in damaged condition',
      description:
        'The laptop I ordered arrived with a cracked screen. The packaging was intact which suggests internal mishandling. Order #ORD-887432. I need an immediate replacement or full refund.',
      category: 'Service',
      priority: 'Critical',
      status: 'InProgress',
      submittedBy: users[3]._id,
      assignedTo: agents[3]._id,
    },
    {
      title: 'Two-factor authentication not working',
      description:
        'Since last week, I am not receiving the SMS OTP for two-factor authentication. I have verified my phone number is correct in settings. This is preventing me from accessing my account securely.',
      category: 'Technical',
      priority: 'Critical',
      status: 'Open',
      submittedBy: users[4]._id,
      assignedTo: agents[0]._id,
    },
    {
      title: 'Monthly subscription auto-renewed without notice',
      description:
        'My annual subscription auto-renewed without sending any reminder email as stated in your terms. I would like to cancel and receive a prorated refund for the unused months.',
      category: 'Billing',
      priority: 'Medium',
      status: 'Pending',
      submittedBy: users[0]._id,
      assignedTo: null,
    },
    {
      title: 'Data export feature not functioning',
      description:
        'When I click "Export to CSV" on the reports page, nothing happens. No download starts, no error message appears. This is critical for our monthly financial reporting.',
      category: 'Technical',
      priority: 'High',
      status: 'Open',
      submittedBy: users[1]._id,
      assignedTo: agents[0]._id,
    },
    {
      title: 'HR portal showing incorrect leave balance',
      description:
        'My leave portal shows 5 days remaining but according to our HR policy, I should have 12 days. This discrepancy is causing issues with my upcoming vacation planning.',
      category: 'HR',
      priority: 'Low',
      status: 'Resolved',
      submittedBy: users[2]._id,
      assignedTo: agents[3]._id,
    },
    {
      title: 'API rate limit too restrictive for business use',
      description:
        'The current API rate limit of 100 requests/minute is insufficient for our enterprise integration. We need at least 1000 requests/minute. Please review our enterprise plan options.',
      category: 'Technical',
      priority: 'Medium',
      status: 'Closed',
      submittedBy: users[3]._id,
      assignedTo: agents[0]._id,
    },
    {
      title: 'General inquiry about service upgrade',
      description:
        'I would like to understand the differences between your Standard and Premium plans. Specifically interested in data storage limits, API access, and support response times.',
      category: 'General',
      priority: 'Low',
      status: 'Resolved',
      submittedBy: users[4]._id,
      assignedTo: agents[3]._id,
    },
    {
      title: 'Password reset email not arriving',
      description:
        'I requested a password reset 3 times today and have not received any email. I have checked spam/junk folders. My email alice@example.com is verified in the system.',
      category: 'Technical',
      priority: 'High',
      status: 'InProgress',
      submittedBy: users[0]._id,
      assignedTo: agents[0]._id,
    },
    {
      title: 'Double charged for same transaction',
      description:
        'I was charged twice for Transaction ID TXN-445891 on December 10th. Both charges appear on my credit card statement. Please investigate and refund the duplicate charge of $79.99.',
      category: 'Billing',
      priority: 'High',
      status: 'Open',
      submittedBy: users[1]._id,
      assignedTo: agents[1]._id,
    },
    {
      title: 'File upload limit too small for project needs',
      description:
        'The 5MB file upload limit prevents us from uploading project documentation. We regularly work with files between 20-50MB. Is there an enterprise option with higher limits?',
      category: 'General',
      priority: 'Low',
      status: 'Pending',
      submittedBy: users[2]._id,
      assignedTo: null,
    },
    {
      title: 'Payroll calculation errors for December',
      description:
        'Several employees have reported incorrect overtime calculations in December payroll. The system appears to be using the wrong multiplier (1.2x instead of 1.5x). Affects 23 employees.',
      category: 'HR',
      priority: 'Critical',
      status: 'InProgress',
      submittedBy: users[3]._id,
      assignedTo: agents[3]._id,
    },
    {
      title: 'Dark mode not saving preference',
      description:
        'Every time I log back in, the app reverts to light mode even though I have set dark mode in preferences. This issue started after the last update on December 8th.',
      category: 'Technical',
      priority: 'Low',
      status: 'Closed',
      submittedBy: users[4]._id,
      assignedTo: agents[0]._id,
    },
  ];

  const now = new Date();
  const createdComplaints = [];

  for (const data of complaintsData) {
    const daysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000);

    const complaint = new Complaint({
      ...data,
      statusHistory: [
        {
          status: 'Pending',
          changedBy: data.submittedBy,
          note: 'Complaint submitted',
          timestamp: createdAt,
        },
      ],
    });

    if (data.status !== 'Pending' && data.assignedTo) {
      complaint.statusHistory.push({
        status: 'Open',
        changedBy: admin._id,
        note: 'Assigned to agent',
        timestamp: new Date(createdAt.getTime() + 2 * 60 * 60 * 1000),
      });
    }
    if (['InProgress', 'Resolved', 'Closed'].includes(data.status)) {
      complaint.statusHistory.push({
        status: 'InProgress',
        changedBy: data.assignedTo || admin._id,
        note: 'Agent started working on complaint',
        timestamp: new Date(createdAt.getTime() + 24 * 60 * 60 * 1000),
      });
    }
    if (['Resolved', 'Closed'].includes(data.status)) {
      complaint.resolvedAt = new Date(createdAt.getTime() + 3 * 24 * 60 * 60 * 1000);
      complaint.resolutionNote = 'Issue has been investigated and resolved. Please let us know if you experience any further issues.';
      complaint.statusHistory.push({
        status: data.status,
        changedBy: data.assignedTo || admin._id,
        note: 'Complaint resolved successfully',
        timestamp: complaint.resolvedAt,
      });
    }

    complaint.status = data.status;
    await complaint.save();
    createdComplaints.push(complaint);
  }

  // Update agent complaint counts
  for (const agent of agents) {
    const count = await Complaint.countDocuments({
      assignedTo: agent._id,
      status: { $nin: ['Resolved', 'Closed'] },
    });
    await User.findByIdAndUpdate(agent._id, { complaintsAssigned: count });
  }

  console.log('💬 Creating comments...');
  // Add sample comments to first few complaints
  const commentPairs = [
    {
      complaint: createdComplaints[0]._id,
      items: [
        { author: users[0]._id, message: 'Has anyone looked at this issue yet? It is really urgent as I cannot access my account from my phone.', isInternal: false },
        { author: agents[0]._id, message: 'Hi Alice, I have reproduced the issue on our test device. It appears to be related to the latest iOS update. Working on a fix now.', isInternal: false },
        { author: agents[0]._id, message: 'Note to self: Need to check webkit compatibility for login form validation scripts.', isInternal: true },
        { author: users[0]._id, message: 'Thank you for the quick response! Looking forward to the fix.', isInternal: false },
      ],
    },
    {
      complaint: createdComplaints[1]._id,
      items: [
        { author: users[1]._id, message: 'I have attached the original contract showing the correct pricing. Please process the refund ASAP.', isInternal: false },
        { author: agents[1]._id, message: 'Hello Bob, I have reviewed your account and can confirm the billing discrepancy. I am escalating this to the billing team for a refund of $100.', isInternal: false },
      ],
    },
    {
      complaint: createdComplaints[3]._id,
      items: [
        { author: users[3]._id, message: 'This is extremely urgent. The laptop was for an important client presentation tomorrow.', isInternal: false },
        { author: agents[3]._id, message: 'I completely understand the urgency. I have escalated this to our logistics team and a replacement will be shipped via express delivery. Tracking number will be sent within 2 hours.', isInternal: false },
        { author: users[3]._id, message: 'Thank you David. I received the tracking number. The replacement arrived and it is in perfect condition.', isInternal: false },
      ],
    },
  ];

  for (const pair of commentPairs) {
    for (const item of pair.items) {
      await Comment.create({
        complaint: pair.complaint,
        author: item.author,
        message: item.message,
        isInternal: item.isInternal,
      });
    }
  }

  console.log('\n✅ Seed data created successfully!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔑 LOGIN CREDENTIALS:');
  console.log('👑 Admin:  admin@complaintpro.com  | Admin@123');
  console.log('🛠️  Agent:  sarah@complaintpro.com | Agent@123');
  console.log('🛠️  Agent:  james@complaintpro.com | Agent@123');
  console.log('👤 User:   alice@example.com       | User@123');
  console.log('👤 User:   bob@example.com         | User@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📊 Created: ${users.length + agents.length + 1} users, ${createdComplaints.length} complaints`);

  process.exit(0);
};

seedData().catch((err) => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
