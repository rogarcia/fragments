import { ExecutionResultAgent } from '@/lib/types'
import { Sandbox } from '@e2b/code-interpreter'
import { ModelMessage } from 'ai'
const sandboxTimeout = 5 * 60 * 1000 // 5 minutes in ms

// export const maxDuration = 60

const anthropicApiKey = process.env.ANTHROPIC_API_KEY

export async function POST(req: Request) {
  const {
    messages,
    userID,
    teamID,
    accessToken,
  }: {
    messages: ModelMessage[]
    userID: string | undefined
    teamID: string | undefined
    accessToken: string | undefined
  } = await req.json()
  console.log('userID', userID)
  console.log('teamID', teamID)
  console.log('messages', messages[messages.length - 1].content)

  const sbx = await Sandbox.create('anthropic-claude-code', {
    metadata: {
      template: 'anthropic-claude-code',
      userID: userID ?? '',
      teamID: teamID ?? '',
    },
    timeoutMs: sandboxTimeout,
    envs: {
      // You can get your API key from Anthropic Console.
      ANTHROPIC_API_KEY: anthropicApiKey ?? '',
    },
    ...(teamID && accessToken
      ? {
          headers: {
            'X-Supabase-Team': teamID,
            'X-Supabase-Token': accessToken,
          },
        }
      : {}),
  })
  
  const results = await sbx.commands.run(
    // messages.map((message) => message.content).join('\n'),
    `echo 'Create a hello world index.html' | claude -p --dangerously-skip-permissions`,
    {
      timeoutMs: 0,
      onStdout: (data) => {
        console.log(data)
      },
      onStderr: (data) => {
        console.log(data)
      },
    }
  )
  console.log('results', results)

  return new Response(
      JSON.stringify({
        sbxId: sbx?.sandboxId,
        template: 'anthropic-claude-code',
        agentResults: results,
        url: `https://${sbx?.getHost(80)}`,
      } as ExecutionResultAgent),
  )

}
