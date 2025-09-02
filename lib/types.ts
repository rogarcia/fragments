import { TemplateId } from './templates'
import { CommandResult, ExecutionError, Result } from '@e2b/code-interpreter'

type ExecutionResultBase = {
  sbxId: string
}

export type ExecutionResultInterpreter = ExecutionResultBase & {
  template: 'code-interpreter-v1'
  stdout: string[]
  stderr: string[]
  runtimeError?: ExecutionError
  cellResults: Result[]
}

export type ExecutionResultWeb = ExecutionResultBase & {
  template: Exclude<TemplateId, 'code-interpreter-v1'>
  url: string
}

export type ExecutionResultAgent = ExecutionResultBase & {
  template: 'anthropic-claude-code'
  agentResults: CommandResult
  url: string
}

export type ExecutionResult = ExecutionResultInterpreter | ExecutionResultWeb | ExecutionResultAgent
