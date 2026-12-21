// Allowed values for use cases. Kept free of imports so that pure functions
// and their tests can use them without loading the Supabase client.
export const AI_TOOLS = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other']
export const STATUSES = ['Idea', 'Testing', 'In use', 'Rejected']

// Only use cases with this status count toward hours saved and AI tool usage.
export const IN_USE = 'In use'
