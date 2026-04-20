import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function generateMatchSummary(params: {
  teamA: string, teamB: string, scoreA: number, scoreB: number,
  sport: string, venue: string
}): Promise<string> {
  try {
    const res = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 120,
      messages: [{
        role: 'user',
        content: `Generate a punchy 2-sentence grassroots sports match recap:
          ${params.teamA} ${params.scoreA} - ${params.scoreB} ${params.teamB}
          Sport: ${params.sport}. Venue: ${params.venue}.
          Energetic, local commentator tone. No hashtags.`
      }]
    })
    return res.choices[0].message.content ?? ''
  } catch (error) {
    console.error('[Groq] generateMatchSummary failed:', error)
    // Return fallback summary
    return `${params.teamA} ${params.scoreA} - ${params.scoreB} ${params.teamB}. Great match at ${params.venue}!`
  }
}

export async function generatePlayerInsight(params: {
  playerName: string, sport: string, stats: Record<string, number>
}): Promise<string> {
  try {
    const res = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 60,
      messages: [{
        role: 'user',
        content: `One sentence (max 20 words) form insight for grassroots player ${params.playerName}.
          Sport: ${params.sport}. Stats: ${JSON.stringify(params.stats)}.
          Supportive coach tone. Be specific to the numbers.`
      }]
    })
    return res.choices[0].message.content ?? ''
  } catch (error) {
    console.error('[Groq] generatePlayerInsight failed:', error)
    // Return fallback insight
    return `${params.playerName} is showing great form!`
  }
}

export async function generateTrainingReminder(params: {
  teamName: string, sessionTitle: string, location: string
}): Promise<string> {
  try {
    const res = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 40,
      messages: [{
        role: 'user',
        content: `Punchy training reminder, 1 sentence max 15 words.
          Team: ${params.teamName}. Session: ${params.sessionTitle}. At: ${params.location}.
          Motivating, not corporate.`
      }]
    })
    return res.choices[0].message.content ?? ''
  } catch (error) {
    console.error('[Groq] generateTrainingReminder failed:', error)
    // Return fallback reminder
    return `Don't miss ${params.sessionTitle} training at ${params.location}!`
  }
}
