// Prisma-based types
export type User = {
  id: string
  name: string
  email: string
  password_hash: string
  avatar_url?: string | null
  role: Role
  bio?: string | null
  created_at: Date
}

export type Team = {
  id: string
  name: string
  sport: Sport
  description?: string | null
  logo_url?: string | null
  visibility: Visibility
  captain_id: string
  city: string
  created_at: Date
  captain?: User
  memberships?: TeamMembership[]
  _count?: {
    memberships: number
  }
}

export type TeamMembership = {
  id: string
  team_id: string
  user_id: string
  status: MembershipStatus
  joined_at?: Date | null
  team?: Team
  user?: User
}

export type TrainingSession = {
  id: string
  team_id: string
  created_by: string
  title: string
  date: Date
  time: string
  location: string
  notes?: string | null
  created_at: Date
  team?: Team
  creator?: User
  rsvps?: TrainingRSVP[]
  _count?: {
    rsvps: number
  }
}

export type TrainingRSVP = {
  id: string
  session_id: string
  user_id: string
  response: RSVPResponse
  session?: TrainingSession
  user?: User
}

export type Match = {
  id: string
  team_a_id: string
  team_b_id: string
  tournament_id?: string | null
  date: Date
  venue: string
  sport: Sport
  status: MatchStatus
  score_a?: number | null
  score_b?: number | null
  ai_summary?: string | null
  created_at: Date
  team_a?: Team
  team_b?: Team
  tournament?: Tournament
  availability?: MatchAvailability[]
  _count?: {
    availability: number
  }
}

export type MatchAvailability = {
  id: string
  match_id: string
  user_id: string
  available: RSVPResponse
  match?: Match
  user?: User
}

export type Post = {
  id: string
  team_id: string
  author_id: string
  caption: string
  media_urls: string[]
  media_type: MediaType
  created_at: Date
  team?: Team
  author?: User
  reactions?: Reaction[]
  _count?: {
    reactions: number
  }
}

export type Reaction = {
  id: string
  post_id: string
  user_id: string
  emoji: ReactionEmoji
  post?: Post
  user?: User
}

export type Tournament = {
  id: string
  name: string
  sport: Sport
  format: TournamentFormat
  organiser_id: string
  status: TournamentStatus
  city: string
  start_date: Date
  end_date: Date
  created_at: Date
  organiser?: User
  teams?: TournamentTeam[]
  matches?: Match[]
  standings?: Standing[]
  _count?: {
    teams: number
  }
}

export type TournamentTeam = {
  id: string
  tournament_id: string
  team_id: string
  status: MembershipStatus
  applied_at: Date
  tournament?: Tournament
  team?: Team
}

export type Standing = {
  id: string
  tournament_id: string
  team_id: string
  played: number
  won: number
  lost: number
  drawn: number
  points: number
  goal_difference: number
  tournament?: Tournament
  team?: Team
}

export type PlayerStat = {
  id: string
  user_id: string
  team_id: string
  sport: Sport
  match_id?: string | null
  cricket_runs?: number | null
  cricket_wickets?: number | null
  cricket_catches?: number | null
  cricket_stumpings?: number | null
  football_goals?: number | null
  football_assists?: number | null
  football_yellow_cards?: number | null
  football_red_cards?: number | null
  football_clean_sheets?: number | null
  basketball_points?: number | null
  basketball_rebounds?: number | null
  basketball_assists?: number | null
  basketball_steals?: number | null
  basketball_blocks?: number | null
  user?: User
  team?: Team
  match?: Match
}

export type Follow = {
  id: string
  follower_id: string
  entity_type: FollowEntityType
  entity_id: string
  created_at: Date
}

export type Notification = {
  id: string
  user_id: string
  type: string
  title: string
  body: string
  read: boolean
  link?: string | null
  created_at: Date
}

// Enums
export enum Role {
  PLAYER = 'PLAYER',
  CAPTAIN = 'CAPTAIN',
  ORGANISER = 'ORGANISER',
  FAN = 'FAN'
}

export enum Sport {
  CRICKET = 'CRICKET',
  FOOTBALL = 'FOOTBALL',
  BASKETBALL = 'BASKETBALL'
}

export enum Visibility {
  PUBLIC = 'PUBLIC',
  INVITE_ONLY = 'INVITE_ONLY'
}

export enum RSVPResponse {
  GOING = 'GOING',
  NOT_GOING = 'NOT_GOING',
  MAYBE = 'MAYBE'
}

export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO'
}

export enum ReactionEmoji {
  FIRE = 'FIRE',
  HEART = 'HEART',
  CLAP = 'CLAP',
  GOAT = 'GOAT'
}

export enum TournamentFormat {
  ROUND_ROBIN = 'ROUND_ROBIN',
  KNOCKOUT = 'KNOCKOUT'
}

export enum TournamentStatus {
  DRAFT = 'DRAFT',
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export enum MatchStatus {
  SCHEDULED = 'SCHEDULED',
  LIVE = 'LIVE',
  COMPLETED = 'COMPLETED'
}

export enum MembershipStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum FollowEntityType {
  TEAM = 'TEAM',
  TOURNAMENT = 'TOURNAMENT'
}

// UI-specific types
export type TabType = 'feed' | 'roster' | 'fixtures' | 'stats' | 'fixtures' | 'standings' | 'bracket'

export type SportColor = {
  cricket: string
  football: string
  basketball: string
}

export type NotificationType = 'training_reminder' | 'match_scheduled' | 'new_post' | 'team_invite' | 'tournament_update'

export type CreatePostData = {
  team_id: string
  caption: string
  media_urls: string[]
  media_type: MediaType
}

export type CreateTeamData = {
  name: string
  sport: Sport
  description?: string
  city: string
  visibility: Visibility
}

export type CreateTournamentData = {
  name: string
  sport: Sport
  format: TournamentFormat
  city: string
  start_date: Date
  end_date: Date
}

export type UpdateScoreData = {
  score_a: number
  score_b: number
  status: MatchStatus
}

export type PlayerStatsBySport = {
  cricket?: {
    runs: number
    wickets: number
    catches: number
    stumpings: number
  }
  football?: {
    goals: number
    assists: number
    yellow_cards: number
    red_cards: number
    clean_sheets: number
  }
  basketball?: {
    points: number
    rebounds: number
    assists: number
    steals: number
    blocks: number
  }
}
