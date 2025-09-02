import templates from './templates.json'
// const templates = {
//   'code-interpreter-v1': {
//     name: 'Python data analyst',
//     lib: ['python', 'jupyter', 'numpy', 'pandas', 'matplotlib', 'seaborn', 'plotly'],
//     environment_setup: [],
//     file: 'script.py',
//     instructions: 'Runs code as a Jupyter notebook cell. Strong data analysis angle. Can use complex visualisation to explain results.',
//     port: null,
//   },
//   'nextjs-developer': {
//     name: 'Next.js developer',
//     lib: ['nextjs', 'typescript', '@types/node', '@types/react', '@types/react-dom', 'postcss', 'tailwindcss', 'shadcn'],
//     environment_setup: [
//       'mkdir -p /home/user/nextjs-app',
//       'cd /home/user/nextjs-app',
//       'npx create-next-app@14.2.20 . --ts --tailwind --no-eslint --import-alias "@/*" --use-npm --no-app --no-src-dir',
//       'npx shadcn@2.1.7 init -d', 
//       'npx shadcn@2.1.7 add --all',
//       'mv /home/user/nextjs-app/* /home/user/ && rm -rf /home/user/nextjs-app',
//       'cd /home/user && npx next --turbo',
//       'sleep 3'
//     ],
//     file: 'pages/index.tsx',
//     instructions: `
//     A Next.js 14+ app that reloads automatically. Using the pages router.
//     <base_environment_setup>
//       the list bellow must always be executed before any additional dependency installation commands in the returned fragment.
//       [
//         mkdir -p /home/user/nextjs-app,
//         cd /home/user/nextjs-app,
//         npx create-next-app@14.2.20 . --ts --tailwind --no-eslint --import-alias "@/*" --use-npm --no-app --no-src-dir,
//         npx shadcn@2.1.7 init -d,
//         npx shadcn@2.1.7 add --all,
//         mv /home/user/nextjs-app/* /home/user/ && rm -rf /home/user/nextjs-app,
//         cd /home/user,
//       ]
//     </base_environment_setup>
//     <additional_dependencies_installation>
//       Before providing the commands, make sure to check if the dependencies are already being installed in the base environment setup.
//       If additional dependencies are required, append them to the list of dependencies with non interactive mode flags.
//     </additional_dependencies_installation>
//     `,
//     port: 3000,
//   },
//   'vue-developer': {
//     name: 'Vue.js developer',
//     lib: ['vue@latest', 'nuxt@3.13.0', 'tailwindcss'],
//     environment_setup: [],
//     file: 'app.vue',
//     instructions: 'A Vue.js 3+ app that reloads automatically. Only when asked specifically for a Vue app.',
//     port: 3000,
//   },
//   'streamlit-developer': {
//     name: 'Streamlit developer',
//     lib: ['streamlit', 'pandas', 'numpy', 'matplotlib', 'request', 'seaborn', 'plotly'],
//     environment_setup: [],
//     file: 'app.py',
//     instructions: 'A streamlit app that reloads automatically.',
//     port: 8501,
//   },
//   'gradio-developer': {
//     name: 'Gradio developer',
//     lib: ['gradio', 'pandas', 'numpy', 'matplotlib', 'request', 'seaborn', 'plotly'],
//     environment_setup: [],
//     file: 'app.py',
//     instructions: 'A gradio app. Gradio Blocks/Interface should be called demo.',
//     port: 7860,
//   },
// } as const

export default templates
export type Templates = typeof templates
export type TemplateId = keyof typeof templates
export type TemplateConfig = typeof templates[TemplateId]

export function templatesToPrompt(templates: Templates) {
  return `${Object.entries(templates).map(([id, t], index) => `${index + 1}. ${id}: "${t.instructions}". File: ${t.file || 'none'}. Dependencies installed: ${t.lib.join(', ')}. Port: ${t.port || 'none'}.`).join('\n')}`
  // return `${Object.entries(templates).map(([id, t], index) => `${index + 1}. ${id}: "${t.instructions}". File: ${t.file || 'none'}. Dependencies: ${t.lib.join(', ')}. Port: ${t.port || 'none'}.`).join('\n')}`

}
