export default () => ({
  port: parseInt(process.env.PORT || '3001', 10),
  database: {
    url: process.env.DATABASE_URL,
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  },
  llm: {
    provider: process.env.LLM_PROVIDER || 'openai',
    model: process.env.LLM_MODEL || 'gpt-4o',
    openaiApiKey: process.env.OPENAI_API_KEY,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    googleApiKey: process.env.GOOGLE_API_KEY,
  },
  assemblyai: {
    apiKey: process.env.ASSEMBLYAI_API_KEY,
  },
  pexels: {
    apiKey: process.env.PEXELS_API_KEY,
  },
  processing: {
    defaultMode: process.env.DEFAULT_PROCESSING_MODE || 'fast',
    queuedTaskTimeoutSeconds: parseInt(
      process.env.QUEUED_TASK_TIMEOUT_SECONDS || '180',
      10,
    ),
  },
});
