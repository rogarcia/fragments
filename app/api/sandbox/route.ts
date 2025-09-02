import { FragmentSchema } from '@/lib/schema'
import { ExecutionResultInterpreter, ExecutionResultWeb } from '@/lib/types'
import { Sandbox } from '@e2b/code-interpreter'

const sandboxTimeout = 10 * 60 * 1000 // 10 minute in ms

export const maxDuration = 60

export async function POST(req: Request) {
  const {
    fragment,
    userID,
    teamID,
    accessToken,
  }: {
    fragment: FragmentSchema
    userID: string | undefined
    teamID: string | undefined
    accessToken: string | undefined
  } = await req.json()
  console.log('fragment', fragment)
  console.log('userID', userID)
  // console.log('apiKey', apiKey)

  // Create an interpreter or a sandbox
  const sbx = await Sandbox.create(fragment.template, {
  // Use only default template code-interpreter-v1
  // const sbx = await Sandbox.create({
    metadata: {
      template: fragment.template,
      userID: userID ?? '',
      teamID: teamID ?? '',
    },
    timeoutMs: sandboxTimeout,
    ...(teamID && accessToken
      ? {
          headers: {
            'X-Supabase-Team': teamID,
            'X-Supabase-Token': accessToken,
          },
        }
      : {}),
  })

    // Setup environment
    // await sbx.commands.run(fragment.environment_setup_command)
    // console.log(
    //   `Environment setup: ${fragment.environment_setup_command} in sandbox ${sbx.sandboxId}`,
    // )

  // Install packages
  if (fragment.has_additional_dependencies) {
    await sbx.commands.run(fragment.install_dependencies_command)
    console.log(
      `Installed dependencies: ${fragment.additional_dependencies.join(', ')} in sandbox ${sbx.sandboxId}`,
    )
  }

  // Install packages
  // if (fragment.install_dependencies_command && Array.isArray(fragment.install_dependencies_command)) {
  //   const result = await sbx.commands.run(fragment.install_dependencies_command.join('; '), {
  //     timeoutMs: 300000, // 5 minutes in ms
  //     onStdout: (data) => {
  //       console.log(data)
  //     },
  //     onStderr: (data) => {
  //       console.log(data)
  //     },
  //   })
  //   console.log(result)

  //   await sbx.commands.run('npx next --turbo', {
  //     background: true,
  //     onStdout: (data) => {
  //       console.log(data)
  //     },
  //     onStderr: (data) => {
  //       console.log(data)
  //     },
  //   })

  //   await sbx.commands.run('sleep 3')
  //   console.log('Started server')

  //   // fragment.install_dependencies_command.forEach(async (command) => {
  //   //   await sbx.commands.run(command)
  //   //   console.log(`Installed dependency: ${command} in sandbox ${sbx.sandboxId}`)
  //   // })
  // }



    // await sbx.commands.run(fragment.install_dependencies_command)
    // console.log(
    //   `Installed dependencies: ${fragment.dependencies.join(', ')} in sandbox ${sbx.sandboxId}`,
    // )

  // Copy code to fs
  if (fragment.code && Array.isArray(fragment.code)) {
    fragment.code.forEach(async (file) => {
      await sbx.files.write(file.file_path, file.file_content)
      console.log(`Copied file to ${file.file_path} in ${sbx.sandboxId}`)
    })
  } else {
    await sbx.files.write(fragment.file_path, fragment.code)
    console.log(`Copied file to ${fragment.file_path} in ${sbx.sandboxId}`)
  }

  // Execute code or return a URL to the running sandbox
  if (fragment.template === 'code-interpreter-v1') {
    const { logs, error, results } = await sbx.runCode(fragment.code || '')

    return new Response(
      JSON.stringify({
        sbxId: sbx?.sandboxId,
        template: fragment.template,
        stdout: logs.stdout,
        stderr: logs.stderr,
        runtimeError: error,
        cellResults: results,
      } as ExecutionResultInterpreter),
    )
  }

  return new Response(
    JSON.stringify({
      sbxId: sbx?.sandboxId,
      template: fragment.template,
      url: `https://${sbx?.getHost(fragment.port || 80)}`,
    } as ExecutionResultWeb),
  )

  // const { logs, error, results } = await sbx.runCode(fragment.code || '')

  // // return new Response(
  //   JSON.stringify({
  //     sbxId: sbx?.sandboxId,
  //     template: "code-interpreter-v1",
  //     url: `https://${sbx?.getHost(fragment.port || 80)}`,
  //     stdout: logs.stdout,
  //     stderr: logs.stderr,
  //     runtimeError: error,
  //     cellResults: results,
  //   } as ExecutionResultInterpreter),
  // )
}
