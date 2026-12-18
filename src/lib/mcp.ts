import { readDataFile } from '@/lib/data';
import { rateLimit } from '@/lib/rate-limit';

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

const TOOLS: MCPTool[] = [
  {
    name: 'get_profile',
    description: 'Returns the public profile information of the portfolio owner.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_education',
    description: 'Returns the academic qualifications and education history.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_projects',
    description: 'Returns the portfolio projects and their details.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_work_experience',
    description: 'Returns internships and professional work experience.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_skills',
    description: 'Returns technical skills and areas of expertise.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_journal',
    description: 'Returns the journal website and relevant information.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

async function getProfile() {
  const data = await readDataFile<Record<string, unknown>>('profile.json');
  return data ?? {};
}

async function getEducation() {
  const data = await readDataFile<{ education: unknown[] }>('profile.json');
  return data?.education ?? [];
}

async function getProjects() {
  const data = await readDataFile<{ projects: unknown[] }>('projects.json');
  return data?.projects ?? [];
}

async function getWorkExperience() {
  const data = await readDataFile<{ work: unknown[] }>('work.json');
  return data?.work ?? [];
}

async function getSkills() {
  const data = await readDataFile<{ skills: string[] }>('profile.json');
  return data?.skills ?? [];
}

async function getJournal() {
  return {
    name: 'Journal',
    url: 'https://journal.rahulkumarpahwa.me',
    description: 'Personal journal and writings.',
  };
}

const TOOL_HANDLERS: Record<string, (args?: unknown) => Promise<unknown>> = {
  get_profile: getProfile,
  get_education: getEducation,
  get_projects: getProjects,
  get_work_experience: getWorkExperience,
  get_skills: getSkills,
  get_journal: getJournal,
};

export function listTools(): MCPTool[] {
  return TOOLS;
}

export async function callTool(name: string, args: unknown) {
  const handler = TOOL_HANDLERS[name];
  if (!handler) {
    throw new MCPError(-32601, `Tool not found: ${name}`);
  }
  const result = await handler(args);
  return result;
}

export class MCPError extends Error {
  code: number;
  data?: unknown;
  constructor(code: number, message: string, data?: unknown) {
    super(message);
    this.code = code;
    this.data = data;
    this.name = 'MCPError';
  }
}

export function mcpRateLimit(key: string) {
  return rateLimit(`mcp:${key}`, { limit: 30, windowMs: 60 * 1000 });
}
