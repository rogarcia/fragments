import { Sandbox } from '@e2b/code-interpreter'
import { ModelMessage } from 'ai'
const sandboxTimeout = 5 * 60 * 1000 // 5 minutes in ms

const anthropicApiKey = process.env.ANTHROPIC_API_KEY
const awsAccessKey = process.env.AWS_ACCESS_KEY_ID
const awsSecretKey = process.env.AWS_SECRET_ACCESS_KEY
const awsBucketName = process.env.AWS_BUCKET_NAME
const sandboxTemplate = 'code-agent-s3fs'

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

  const sbx = await Sandbox.create(sandboxTemplate, {
    metadata: {
      template: sandboxTemplate,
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

  // Make bucket directory
  await sbx.files.makeDir('/home/user/bucket')

  // Create a file with the credentials
  // If you use another path for the credentials you need to add the path in the command s3fs command
  await sbx.files.write('/root/.passwd-s3fs', `${awsAccessKey}:${awsSecretKey}`)
  await sbx.commands.run('sudo chmod 600 /root/.passwd-s3fs')

  // Mount bucket with correct region endpoint
  const s3fsresult = await sbx.commands.run(`sudo s3fs -o allow_other,uid=1000,gid=1000 ${awsBucketName} /home/user/bucket 2>&1`)
  console.log('mount s3fs:', s3fsresult)

  // Check if mount was successful
  const mountCheck = await sbx.commands.run('sudo mount | grep s3fs')
  console.log('mount status check:', mountCheck)
  
  const mountPoint = await sbx.commands.run('sudo df -h /home/user/bucket')
  console.log('mount point check:', mountPoint)

  // Check s3fs logs
  const s3fsLogs = await sbx.commands.run('sudo journalctl -u s3fs --no-pager -n 20 2>&1 || dmesg | tail -20')
  console.log('s3fs logs:', s3fsLogs)

  const statResult = await sbx.commands.run('stat /home/user/bucket 2>&1')
  console.log('stat bucket directory:', statResult)

  // Try basic access
  const lsresult = await sbx.commands.run('ls -la /home/user/bucket 2>&1')
  console.log('ls file in s3fs:', lsresult)

  // Try to cat file in s3fs
  const catresult = await sbx.commands.run('cat /home/user/bucket/upload.txt')
  console.log('cat file in s3fs:', catresult)

  // Try to touch file in s3fs
  const touchresult = await sbx.commands.run('touch /home/user/bucket/test.txt')
  console.log('touch file in s3fs:', touchresult)

  // Try echo to file in s3fs
  const echoresult = await sbx.commands.run('echo "Hello, world!" > /home/user/bucket/test.txt')
  console.log('echo to file in s3fs:', echoresult)
  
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

  return new Response(JSON.stringify({
    sbxId: sbx?.sandboxId,
    description: results.stdout,
    title: results.stdout,
    commentary: "This is a generated code by the agent",
    template: sandboxTemplate,
    port: 3000,
    file_path: 'index.html',
    additional_dependencies: [],
    has_additional_dependencies: false,
    install_dependencies_command: '',
    agentResults: results,
    code: "// This is a generated code by the agent",
    agentUrl: `https://${sbx?.getHost(3000)}`,
  }))

}
