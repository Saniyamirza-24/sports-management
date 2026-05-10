import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Admin user
  const adminHash = await bcrypt.hash('Admin@123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@sports.local' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@sports.local',
      passwordHash: adminHash,
      role: 'ADMIN',
      emailVerified: true,
    },
  });

  // Sports
  const sports = [
    {
      name: 'Cricket',
      slug: 'cricket',
      description: 'The gentleman\'s game — bat, ball, and glory on the pitch.',
      imageUrl: '/sports/cricket.jpg',
      displayOrder: 1,
      rules: {
        sections: [
          { title: 'Team Composition', content: 'Each team consists of 11 players. A match may be played on an oval or rectangular ground of no fixed dimensions.' },
          { title: 'Batting', content: 'The batting team sends two batters to the crease. A batter is dismissed by being bowled, caught, run out, stumped, lbw, or hit wicket.' },
          { title: 'Bowling', content: 'An over consists of 6 legal deliveries. No bowler shall bowl more than 10 overs in a 50-over match. Wides and no-balls are penalised with extra runs.' },
          { title: 'Fielding', content: 'The fielding team places players to restrict scoring and take catches. A maximum of 5 fielders can be placed on the on side.' },
          { title: 'Scoring', content: 'Runs are scored by hitting the ball and running between the wickets, or by hitting boundaries (4 runs along the ground, 6 runs over the boundary).' },
          { title: 'Match Format', content: 'Tournament matches are played in a 20-over format (T20). Each team bats once. The team with the higher score wins.' },
        ],
      },
    },
    {
      name: 'Kho-Kho',
      slug: 'kho-kho',
      description: 'India\'s own — speed, agility, and lightning-fast tag on the field.',
      imageUrl: '/sports/kho-kho.jpg',
      displayOrder: 2,
      rules: {
        sections: [
          { title: 'Teams', content: 'Each team has 12 players; 9 play on the field at a time. The 9 defenders sit in a row alternately facing opposite directions.' },
          { title: 'Chasing', content: 'Only one chaser pursues at a time. The active chaser may tag a defender by touching their body. Chasers may not cross the central lane.' },
          { title: 'Turn', content: 'A turn consists of chasing and defending innings of 9 minutes each. After one turn the teams swap roles. A match has two turns.' },
          { title: 'Scoring', content: 'One point is scored for each defender tagged out. The team with the higher score after two turns wins.' },
          { title: 'Fouls', content: 'Crossing the central lane, going out of bounds while chasing, and giving "Kho" in the wrong direction are fouls and result in a free defender revival.' },
          { title: 'Extra Rules', content: 'The chaser must give "Kho" by touching a sitting defender\'s back and calling "Kho" loudly to transfer the chase.' },
        ],
      },
    },
    {
      name: 'Kabaddi',
      slug: 'kabaddi',
      description: 'One breath. One raid. All heart — the ancient sport of strength and wit.',
      imageUrl: '/sports/kabaddi.jpg',
      displayOrder: 3,
      rules: {
        sections: [
          { title: 'Teams', content: 'Each team has 7 players on the court. Substitutes rotate in after a player is out.' },
          { title: 'The Raid', content: 'The raider crosses the midline into the opponent\'s half while chanting "Kabaddi, Kabaddi..." continuously in one breath. The raider must return before taking another breath.' },
          { title: 'Scoring a Point', content: 'The raider scores a point for every defender they tag and successfully return to their half. Defenders score a point by tackling the raider before they return.' },
          { title: 'Out Rule', content: 'A player is out if: they are tagged by the raider and the raider returns, or they are tackled outside the court boundary.' },
          { title: 'Revival', content: 'An out player is revived when their team scores a point. Teams with all players out concede a lona (2 bonus points) and all players are revived.' },
          { title: 'Match Duration', content: 'Two halves of 20 minutes with a 5-minute break. The team with more points at full time wins.' },
        ],
      },
    },
  ];

  for (const sport of sports) {
    await prisma.sport.upsert({
      where: { slug: sport.slug },
      update: {},
      create: sport,
    });
  }

  // Sample events
  const cricket = await prisma.sport.findUnique({ where: { slug: 'cricket' } });
  const kabaddi = await prisma.sport.findUnique({ where: { slug: 'kabaddi' } });
  const khokho  = await prisma.sport.findUnique({ where: { slug: 'kho-kho' } });
  const admin   = await prisma.user.findUnique({ where: { email: 'admin@sports.local' } });

  if (cricket && kabaddi && khokho && admin) {
    const now = new Date();
    const d = (days: number) => new Date(now.getTime() + days * 86400_000);

    await prisma.event.upsert({
      where: { id: 'seed-event-1' },
      update: {},
      create: {
        id: 'seed-event-1',
        sportId: cricket.id,
        title: 'Inter-Dept Cricket Championship 2024',
        description: 'Annual inter-department T20 cricket tournament. All departments welcome.',
        venue: 'College Ground A',
        startDate: d(-10), endDate: d(-8), registrationDeadline: d(-15),
        maxParticipants: 80, eventType: 'TEAM', status: 'COMPLETED',
        minPlayersPerTeam: 11, maxPlayersPerTeam: 15,
        resultsNotes: 'CSE Department won the championship, defeating ECE by 34 runs in the final. MoM: Arjun Sharma (72* off 41 balls).',
        createdBy: admin.id,
      },
    });

    await prisma.event.upsert({
      where: { id: 'seed-event-2' },
      update: {},
      create: {
        id: 'seed-event-2',
        sportId: kabaddi.id,
        title: 'Kabaddi Premier League — Spring 2025',
        description: 'Spring semester Kabaddi tournament. Teams of 7 players from any department.',
        venue: 'Indoor Sports Hall',
        startDate: d(-2), endDate: d(3), registrationDeadline: d(-5),
        maxParticipants: 56, eventType: 'TEAM', status: 'ONGOING',
        minPlayersPerTeam: 7, maxPlayersPerTeam: 10,
        createdBy: admin.id,
      },
    });

    // Second ongoing event — Cricket T20 so "Who's Playing" shows for multiple sports
    await prisma.event.upsert({
      where: { id: 'seed-event-5' },
      update: {},
      create: {
        id: 'seed-event-5',
        sportId: cricket.id,
        title: 'Cricket Inter-College T20 Cup',
        description: 'Live T20 inter-college cricket tournament currently in progress.',
        venue: 'Main Cricket Ground',
        startDate: d(-1), endDate: d(2), registrationDeadline: d(-4),
        maxParticipants: 44, eventType: 'TEAM', status: 'ONGOING',
        minPlayersPerTeam: 11, maxPlayersPerTeam: 15,
        createdBy: admin.id,
      },
    });

    await prisma.event.upsert({
      where: { id: 'seed-event-3' },
      update: {},
      create: {
        id: 'seed-event-3',
        sportId: khokho.id,
        title: 'Kho-Kho Open Championship',
        description: 'Open Kho-Kho championship for all students. Solo participation, teams formed by organizers.',
        venue: 'Outdoor Court B',
        startDate: d(15), endDate: d(16), registrationDeadline: d(10),
        maxParticipants: 120, eventType: 'SOLO', status: 'UPCOMING',
        createdBy: admin.id,
      },
    });

    await prisma.event.upsert({
      where: { id: 'seed-event-4' },
      update: {},
      create: {
        id: 'seed-event-4',
        sportId: cricket.id,
        title: 'Cricket T10 Blitz — Freshers Edition',
        description: 'A quick T10 format cricket tournament exclusively for first-year students.',
        venue: 'College Ground B',
        startDate: d(25), endDate: d(26), registrationDeadline: d(20),
        maxParticipants: 60, eventType: 'TEAM', status: 'UPCOMING',
        minPlayersPerTeam: 11, maxPlayersPerTeam: 15,
        createdBy: admin.id,
      },
    });
  }

  // Seed teams for the ongoing Kabaddi event so "Who's Playing" shows real data
  const ongoingKabaddi = await prisma.event.findUnique({ where: { id: 'seed-event-2' } });
  if (ongoingKabaddi && admin) {
    const teamSeeds = [
      {
        email: 'student.cse@sports.local',
        name: 'Ravi Kumar (CSE)',
        teamName: 'CSE Raiders',
        players: [
          { name: 'Ravi Kumar' }, { name: 'Amit Singh' }, { name: 'Priya Nair' },
          { name: 'Suresh Babu' }, { name: 'Kiran Rao' }, { name: 'Deepak Verma' }, { name: 'Sneha Pillai' },
        ],
      },
      {
        email: 'student.ece@sports.local',
        name: 'Meera Iyer (ECE)',
        teamName: 'ECE Challengers',
        players: [
          { name: 'Meera Iyer' }, { name: 'Arjun Patel' }, { name: 'Lakshmi Devi' },
          { name: 'Rohan Mehta' }, { name: 'Ananya Sharma' }, { name: 'Vijay Krishnan' }, { name: 'Pooja Reddy' },
        ],
      },
      {
        email: 'student.mech@sports.local',
        name: 'Santhosh Raj (MECH)',
        teamName: 'MECH Warriors',
        players: [
          { name: 'Santhosh Raj' }, { name: 'Naveen Kumar' }, { name: 'Divya Menon' },
          { name: 'Karthik Nair' }, { name: 'Bhavana Sree' }, { name: 'Harish Kumar' }, { name: 'Asha Thomas' },
        ],
      },
      {
        email: 'student.civil@sports.local',
        name: 'Pradeep Nair (CIVIL)',
        teamName: 'CIVIL Titans',
        players: [
          { name: 'Pradeep Nair' }, { name: 'Arun Menon' }, { name: 'Reshma Das' },
          { name: 'Vishnu Prasad' }, { name: 'Sindhu Lal' }, { name: 'Biju Thomas' }, { name: 'Neethu Jose' },
        ],
      },
      {
        email: 'student.it@sports.local',
        name: 'Aakash Menon (IT)',
        teamName: 'IT Strikers',
        players: [
          { name: 'Aakash Menon' }, { name: 'Rohit Das' }, { name: 'Swathi Krishna' },
          { name: 'Nikhil Sharma' }, { name: 'Fathima Noor' }, { name: 'Jithin Paul' }, { name: 'Rekha Varma' },
        ],
      },
      {
        email: 'student.eee@sports.local',
        name: 'Kavya Suresh (EEE)',
        teamName: 'EEE Powerhouse',
        players: [
          { name: 'Kavya Suresh' }, { name: 'Arun Pillai' }, { name: 'Bindu Lal' },
          { name: 'Sreeraj Nair' }, { name: 'Diya Mohan' }, { name: 'Vivek Raj' }, { name: 'Anjali Krishnan' },
        ],
      },
      {
        email: 'student.chem@sports.local',
        name: 'Rahul Varghese (CHEM)',
        teamName: 'CHEM Blazers',
        players: [
          { name: 'Rahul Varghese' }, { name: 'Sreeja Anand' }, { name: 'Midhun Jose' },
          { name: 'Aiswarya Ravi' }, { name: 'Sharath Kumar' }, { name: 'Nimmi Thomas' }, { name: 'Bipin Raj' },
        ],
      },
      {
        email: 'student.bio@sports.local',
        name: 'Sanjana Gopinath (BIO)',
        teamName: 'BIO Force',
        players: [
          { name: 'Sanjana Gopinath' }, { name: 'Akshay Nambiar' }, { name: 'Parvathy Das' },
          { name: 'Vishakh Menon' }, { name: 'Lekha Pillai' }, { name: 'Arjun Sasi' }, { name: 'Devika Rajan' },
        ],
      },
    ];

    const pwHash = await bcrypt.hash('Student@123', 12);

    for (const team of teamSeeds) {
      const teamUser = await prisma.user.upsert({
        where: { email: team.email },
        update: {},
        create: {
          name: team.name,
          email: team.email,
          passwordHash: pwHash,
          role: 'STUDENT',
          emailVerified: true,
        },
      });

      await prisma.registration.upsert({
        where: { eventId_userId: { eventId: ongoingKabaddi.id, userId: teamUser.id } },
        update: {},
        create: {
          eventId: ongoingKabaddi.id,
          userId: teamUser.id,
          status: 'CONFIRMED',
          teamName: team.teamName,
          players: team.players,
          collegeName: 'Sports College of Engineering',
        },
      });
    }
  }

  // Seed teams for the ongoing Cricket T20 event
  const ongoingCricket = await prisma.event.findUnique({ where: { id: 'seed-event-5' } });
  if (ongoingCricket && admin) {
    const cricketTeams = [
      {
        email: 'cricket.cse@sports.local', name: 'Arjun Sharma (CSE-Cricket)',
        teamName: 'CSE Strikers',
        players: [
          { name: 'Arjun Sharma' }, { name: 'Rahul Nair' }, { name: 'Deepak Menon' },
          { name: 'Suresh Kumar' }, { name: 'Vikram Pillai' }, { name: 'Arun Das' },
          { name: 'Kiran Raj' }, { name: 'Nikhil Varma' }, { name: 'Sanjay Iyer' },
          { name: 'Pranav Nambiar' }, { name: 'Rohit Krishnan' },
        ],
      },
      {
        email: 'cricket.ece@sports.local', name: 'Vikas Reddy (ECE-Cricket)',
        teamName: 'ECE Thunder',
        players: [
          { name: 'Vikas Reddy' }, { name: 'Aditya Saha' }, { name: 'Manish Tiwari' },
          { name: 'Rohan Gupta' }, { name: 'Sachin Dubey' }, { name: 'Yash Patel' },
          { name: 'Akash Singh' }, { name: 'Ritesh Yadav' }, { name: 'Varun Mishra' },
          { name: 'Dev Joshi' }, { name: 'Kunal Mehta' },
        ],
      },
      {
        email: 'cricket.mech@sports.local', name: 'Siddharth Bose (MECH-Cricket)',
        teamName: 'MECH Royals',
        players: [
          { name: 'Siddharth Bose' }, { name: 'Anand Roy' }, { name: 'Parth Sen' },
          { name: 'Nilesh Das' }, { name: 'Raju Chatterjee' }, { name: 'Sourav Paul' },
          { name: 'Tapas Ghosh' }, { name: 'Biswas Mitra' }, { name: 'Arnab Dey' },
          { name: 'Subhash Kundu' }, { name: 'Prasanta Mondal' },
        ],
      },
      {
        email: 'cricket.civil@sports.local', name: 'Haresh Patel (CIVIL-Cricket)',
        teamName: 'CIVIL Lions',
        players: [
          { name: 'Haresh Patel' }, { name: 'Jignesh Shah' }, { name: 'Krunal Dave' },
          { name: 'Mahesh Solanki' }, { name: 'Nilesh Trivedi' }, { name: 'Paresh Joshi' },
          { name: 'Rajesh Bhatt' }, { name: 'Sanjay Chauhan' }, { name: 'Umesh Vyas' },
          { name: 'Vijay Parmar' }, { name: 'Yogesh Pandya' },
        ],
      },
    ];

    const pwHash2 = await bcrypt.hash('Student@123', 12);
    for (const team of cricketTeams) {
      const teamUser = await prisma.user.upsert({
        where: { email: team.email },
        update: {},
        create: {
          name: team.name, email: team.email, passwordHash: pwHash2,
          role: 'STUDENT', emailVerified: true,
        },
      });
      await prisma.registration.upsert({
        where: { eventId_userId: { eventId: ongoingCricket.id, userId: teamUser.id } },
        update: {},
        create: {
          eventId: ongoingCricket.id, userId: teamUser.id,
          status: 'CONFIRMED', teamName: team.teamName,
          players: team.players, collegeName: 'Sports College of Engineering',
        },
      });
    }
  }

  console.log('Seed complete.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
