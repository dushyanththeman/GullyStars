import { PrismaClient } from '@prisma/client'

const {
  Role,
  Sport,
  Visibility,
  RSVPResponse,
  MediaType,
  ReactionEmoji,
  TournamentFormat,
  TournamentStatus,
  MatchStatus,
  MembershipStatus,
  FollowEntityType,
} = require('@prisma/client')
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Clean up existing data
  await prisma.notification.deleteMany()
  await prisma.follow.deleteMany()
  await prisma.reaction.deleteMany()
  await prisma.playerStat.deleteMany()
  await prisma.standing.deleteMany()
  await prisma.matchAvailability.deleteMany()
  await prisma.trainingRSVP.deleteMany()
  await prisma.tournamentTeam.deleteMany()
  await prisma.post.deleteMany()
  await prisma.match.deleteMany()
  await prisma.trainingSession.deleteMany()
  await prisma.teamMembership.deleteMany()
  await prisma.tournament.deleteMany()
  await prisma.team.deleteMany()
  await prisma.user.deleteMany()

  // Create users with bcrypt hash "password123"
  const passwordHash = await bcrypt.hash('password123', 10)
  
  const arjun = await prisma.user.create({
    data: {
      name: 'Arjun Sharma',
      email: 'player@gully.dev',
      password_hash: passwordHash,
      role: Role.PLAYER,
      bio: 'Passionate cricket player and football enthusiast',
    },
  })

  const ravi = await prisma.user.create({
    data: {
      name: 'Ravi Patel',
      email: 'captain@gully.dev',
      password_hash: passwordHash,
      role: Role.CAPTAIN,
      bio: 'Experienced captain leading multiple teams',
    },
  })

  const priya = await prisma.user.create({
    data: {
      name: 'Priya Nair',
      email: 'organiser@gully.dev',
      password_hash: passwordHash,
      role: Role.ORGANISER,
      bio: 'Tournament organiser and sports enthusiast',
    },
  })

  const dev = await prisma.user.create({
    data: {
      name: 'Dev Anand',
      email: 'fan@gully.dev',
      password_hash: passwordHash,
      role: Role.FAN,
      bio: 'Sports fan and supporter',
    },
  })

  console.log('Created users')

  // Create teams
  const fcDharavi = await prisma.team.create({
    data: {
      name: 'FC Dharavi',
      sport: Sport.FOOTBALL,
      description: 'Community football team from Dharavi',
      visibility: Visibility.PUBLIC,
      captain_id: ravi.id,
      city: 'Mumbai',
    },
  })

  const mumbaiMonsoons = await prisma.team.create({
    data: {
      name: 'Mumbai Monsoons CC',
      sport: Sport.CRICKET,
      description: 'Cricket team that plays during monsoon season',
      visibility: Visibility.PUBLIC,
      captain_id: ravi.id,
      city: 'Mumbai',
    },
  })

  const hoopsColaba = await prisma.team.create({
    data: {
      name: 'Hoops Colaba',
      sport: Sport.BASKETBALL,
      description: 'Basketball team from Colaba',
      visibility: Visibility.PUBLIC,
      captain_id: ravi.id,
      city: 'Mumbai',
    },
  })

  console.log('Created teams')

  // Create memberships (Arjun is APPROVED member of all 3 teams)
  await prisma.teamMembership.createMany({
    data: [
      { team_id: fcDharavi.id, user_id: arjun.id, status: MembershipStatus.APPROVED },
      { team_id: mumbaiMonsoons.id, user_id: arjun.id, status: MembershipStatus.APPROVED },
      { team_id: hoopsColaba.id, user_id: arjun.id, status: MembershipStatus.APPROVED },
      { team_id: fcDharavi.id, user_id: ravi.id, status: MembershipStatus.APPROVED },
      { team_id: mumbaiMonsoons.id, user_id: ravi.id, status: MembershipStatus.APPROVED },
      { team_id: hoopsColaba.id, user_id: ravi.id, status: MembershipStatus.APPROVED },
    ],
  })

  console.log('Created memberships')

  // Create tournaments
  const dharaviPremierLeague = await prisma.tournament.create({
    data: {
      name: 'Dharavi Premier League',
      sport: Sport.FOOTBALL,
      format: TournamentFormat.ROUND_ROBIN,
      organiser_id: priya.id,
      status: TournamentStatus.IN_PROGRESS,
      city: 'Mumbai',
      start_date: new Date('2024-01-15'),
      end_date: new Date('2024-03-15'),
    },
  })

  const mumbaiT10Cup = await prisma.tournament.create({
    data: {
      name: 'Mumbai T10 Cup',
      sport: Sport.CRICKET,
      format: TournamentFormat.KNOCKOUT,
      organiser_id: priya.id,
      status: TournamentStatus.OPEN,
      city: 'Mumbai',
      start_date: new Date('2024-04-01'),
      end_date: new Date('2024-04-15'),
    },
  })

  console.log('Created tournaments')

  // Apply teams to tournaments
  await prisma.tournamentTeam.createMany({
    data: [
      { tournament_id: dharaviPremierLeague.id, team_id: fcDharavi.id, status: MembershipStatus.APPROVED },
      { tournament_id: dharaviPremierLeague.id, team_id: mumbaiMonsoons.id, status: MembershipStatus.APPROVED },
      { tournament_id: dharaviPremierLeague.id, team_id: hoopsColaba.id, status: MembershipStatus.APPROVED },
      { tournament_id: mumbaiT10Cup.id, team_id: mumbaiMonsoons.id, status: MembershipStatus.APPROVED },
    ],
  })

  console.log('Created tournament teams')

  // Create matches
  const matches = await prisma.match.createMany({
    data: [
      {
        team_a_id: fcDharavi.id,
        team_b_id: mumbaiMonsoons.id,
        tournament_id: dharaviPremierLeague.id,
        date: new Date('2024-01-20'),
        venue: 'Dharavi Ground',
        sport: Sport.FOOTBALL,
        status: MatchStatus.COMPLETED,
        score_a: 2,
        score_b: 1,
      },
      {
        team_a_id: mumbaiMonsoons.id,
        team_b_id: hoopsColaba.id,
        tournament_id: dharaviPremierLeague.id,
        date: new Date('2024-01-25'),
        venue: 'Colaba Court',
        sport: Sport.FOOTBALL,
        status: MatchStatus.COMPLETED,
        score_a: 3,
        score_b: 2,
      },
      {
        team_a_id: fcDharavi.id,
        team_b_id: hoopsColaba.id,
        tournament_id: dharaviPremierLeague.id,
        date: new Date('2024-02-01'),
        venue: 'Mahalaxmi Ground',
        sport: Sport.FOOTBALL,
        status: MatchStatus.SCHEDULED,
      },
      {
        team_a_id: mumbaiMonsoons.id,
        team_b_id: fcDharavi.id,
        tournament_id: mumbaiT10Cup.id,
        date: new Date('2024-04-05'),
        venue: 'Shivaji Park',
        sport: Sport.CRICKET,
        status: MatchStatus.SCHEDULED,
      },
      {
        team_a_id: hoopsColaba.id,
        team_b_id: mumbaiMonsoons.id,
        date: new Date('2024-02-10'),
        venue: 'Andheri Sports Complex',
        sport: Sport.BASKETBALL,
        status: MatchStatus.COMPLETED,
        score_a: 85,
        score_b: 78,
      },
    ],
  })

  console.log('Created matches')

  // Create training sessions
  const trainingSessions = await prisma.trainingSession.createMany({
    data: [
      {
        team_id: fcDharavi.id,
        created_by: ravi.id,
        title: 'Evening Practice',
        date: new Date('2024-02-15'),
        time: '18:00',
        location: 'Dharavi Ground',
        notes: 'Focus on passing drills',
      },
      {
        team_id: fcDharavi.id,
        created_by: ravi.id,
        title: 'Weekend Match Practice',
        date: new Date('2024-02-17'),
        time: '10:00',
        location: 'Dharavi Ground',
        notes: 'Full team practice match',
      },
      {
        team_id: mumbaiMonsoons.id,
        created_by: ravi.id,
        title: 'Net Session',
        date: new Date('2024-02-16'),
        time: '16:00',
        location: 'Shivaji Park Nets',
        notes: 'Batting and bowling practice',
      },
    ],
  })

  console.log('Created training sessions')

  // Create training RSVPs (Arjun GOING to all)
  const sessions = await prisma.trainingSession.findMany()
  await prisma.trainingRSVP.createMany({
    data: sessions.map((session: any) => ({
      session_id: session.id,
      user_id: arjun.id,
      response: RSVPResponse.GOING,
    })),
  })

  console.log('Created training RSVPs')

  // Create posts
  const posts = await prisma.post.createMany({
    data: [
      {
        team_id: fcDharavi.id,
        author_id: ravi.id,
        caption: 'Great practice session today! Team looking sharp for the upcoming tournament. #FCDFamily #DharaviPride',
        media_urls: ['https://picsum.photos/400/300?random=1'],
        media_type: MediaType.IMAGE,
      },
      {
        team_id: mumbaiMonsoons.id,
        author_id: ravi.id,
        caption: 'Monsoon season is here! Time for some exciting cricket. Who\'s ready for the T10 Cup? #Cricket #MumbaiMonsoons',
        media_urls: ['https://picsum.photos/400/300?random=2'],
        media_type: MediaType.IMAGE,
      },
      {
        team_id: hoopsColaba.id,
        author_id: ravi.id,
        caption: 'New jerseys have arrived! Looking fresh for the season. Thanks to our sponsors! #Basketball #HoopsColaba',
        media_urls: ['https://picsum.photos/400/300?random=3'],
        media_type: MediaType.IMAGE,
      },
      {
        team_id: fcDharavi.id,
        author_id: ravi.id,
        caption: 'Match day tomorrow! Be there at 6 PM sharp. Let\'s bring home the win! #Football #Dharavi',
        media_urls: ['https://picsum.photos/400/300?random=4'],
        media_type: MediaType.IMAGE,
      },
      {
        team_id: mumbaiMonsoons.id,
        author_id: ravi.id,
        caption: 'Victory! 3 wickets win in a thrilling finish. Excellent team effort everyone! #CricketWin',
        media_urls: ['https://picsum.photos/400/300?random=5'],
        media_type: MediaType.IMAGE,
      },
    ],
  })

  console.log('Created posts')

  // Create reactions on posts
  const createdPosts = await prisma.post.findMany()
  await prisma.reaction.createMany({
    data: [
      { post_id: createdPosts[0].id, user_id: arjun.id, emoji: ReactionEmoji.FIRE },
      { post_id: createdPosts[0].id, user_id: priya.id, emoji: ReactionEmoji.HEART },
      { post_id: createdPosts[1].id, user_id: arjun.id, emoji: ReactionEmoji.CLAP },
      { post_id: createdPosts[2].id, user_id: arjun.id, emoji: ReactionEmoji.GOAT },
      { post_id: createdPosts[3].id, user_id: dev.id, emoji: ReactionEmoji.FIRE },
      { post_id: createdPosts[4].id, user_id: arjun.id, emoji: ReactionEmoji.HEART },
      { post_id: createdPosts[4].id, user_id: priya.id, emoji: ReactionEmoji.CLAP },
    ],
  })

  console.log('Created reactions')

  // Create player stats for Arjun
  await prisma.playerStat.createMany({
    data: [
      {
        user_id: arjun.id,
        team_id: fcDharavi.id,
        sport: Sport.FOOTBALL,
        football_goals: 12,
        football_assists: 8,
        football_yellow_cards: 2,
        football_clean_sheets: 3,
      },
      {
        user_id: arjun.id,
        team_id: mumbaiMonsoons.id,
        sport: Sport.CRICKET,
        cricket_runs: 245,
        cricket_wickets: 15,
        cricket_catches: 8,
      },
      {
        user_id: arjun.id,
        team_id: hoopsColaba.id,
        sport: Sport.BASKETBALL,
        basketball_points: 156,
        basketball_rebounds: 45,
        basketball_assists: 23,
        basketball_steals: 12,
      },
    ],
  })

  console.log('Created player stats')

  // Create standings for Dharavi Premier League
  await prisma.standing.createMany({
    data: [
      {
        tournament_id: dharaviPremierLeague.id,
        team_id: fcDharavi.id,
        played: 2,
        won: 1,
        lost: 1,
        drawn: 0,
        points: 3,
        goal_difference: 1,
      },
      {
        tournament_id: dharaviPremierLeague.id,
        team_id: mumbaiMonsoons.id,
        played: 2,
        won: 1,
        lost: 1,
        drawn: 0,
        points: 3,
        goal_difference: 0,
      },
      {
        tournament_id: dharaviPremierLeague.id,
        team_id: hoopsColaba.id,
        played: 1,
        won: 0,
        lost: 1,
        drawn: 0,
        points: 0,
        goal_difference: -1,
      },
    ],
  })

  console.log('Created standings')

  // Create notifications for Arjun
  await prisma.notification.createMany({
    data: [
      {
        user_id: arjun.id,
        type: 'training_reminder',
        title: 'Training Reminder',
        body: 'Evening Practice at Dharavi Ground today at 6:00 PM',
        link: `/teams/${fcDharavi.id}/training`,
      },
      {
        user_id: arjun.id,
        type: 'match_scheduled',
        title: 'Match Scheduled',
        body: 'FC Dharavi vs Hoops Colaba on Feb 1 at Mahalaxmi Ground',
        link: `/matches/1`,
      },
      {
        user_id: arjun.id,
        type: 'new_post',
        title: 'New Post',
        body: 'Ravi posted in FC Dharavi',
        link: `/teams/${fcDharavi.id}`,
      },
    ],
  })

  console.log('Created notifications')

  // Create follows (Arjun follows all teams and tournaments)
  await prisma.follow.createMany({
    data: [
      { follower_id: arjun.id, entity_type: FollowEntityType.TEAM, entity_id: fcDharavi.id },
      { follower_id: arjun.id, entity_type: FollowEntityType.TEAM, entity_id: mumbaiMonsoons.id },
      { follower_id: arjun.id, entity_type: FollowEntityType.TEAM, entity_id: hoopsColaba.id },
      { follower_id: arjun.id, entity_type: FollowEntityType.TOURNAMENT, entity_id: dharaviPremierLeague.id },
      { follower_id: arjun.id, entity_type: FollowEntityType.TOURNAMENT, entity_id: mumbaiT10Cup.id },
    ],
  })

  console.log('Created follows')

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
