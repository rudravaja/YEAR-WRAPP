export type ProjectStatus = 'Shipped' | 'Completed' | 'In Progress' | 'Prototype';

export interface PassportProfile {
  name: string;
  handle: string;
  role: string;
  location: string;
  passportId: string;
}

export interface PassportStats {
  appsBuilt: number;
  appsShipped: number;
  promptsWritten: number;
  tokensGenerated: number;
  projectsCompleted: number;
  daysActive: number;
  longestStreak: number;
}

export interface IdentityTrait {
  label: string;
  score: number; // 0 - 100
}

export interface CreativeIdentity {
  personality: string;
  personalityTagline: string;
  creativeStrength: string;
  developmentStyle: string;
  topCategory: string;
  achievementTitle: string;
  traits: IdentityTrait[];
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  category: string;
  createdAt: string;
  status: ProjectStatus;
  technologies: string[];
  accentColor: string;
  isMajorShipment?: boolean;
  isHighlight?: boolean;
  impactMetric?: string;
}

export interface MonthlyActivity {
  month: string;
  prompts: number;
  appsStarted: number;
  appsShipped: number;
  milestone?: string;
}

export interface PromptMilestone {
  title: string;
  detail: string;
  date: string;
}

export interface PromptTopic {
  topic: string;
  count: number;
}

export interface PromptJourney {
  mostActiveMonth: string;
  averagePromptsPerDay: number;
  milestones: PromptMilestone[];
  topTopics: PromptTopic[];
  creativePatterns: string[];
}

export type ToolCategory = 'AI Model' | 'Framework' | 'Language' | 'Platform' | 'Design';

export interface ToolItem {
  name: string;
  category: ToolCategory;
  usageScore: number; // 0 - 100
  projectsCount: number;
  note: string;
}

export interface FutureGoal {
  id: string;
  title: string;
  targetDate: string;
  category: string;
  description: string;
}

export interface InternshipJourney {
  internName: string;
  internshipRole: string;
  startDate: string;
  skillsLearned: string[];
  technologiesExplored: string[];
  tasksCompleted: string[];
  projectsWorkedOn: string[];
  memorableMoments: string;
  keyTakeaways: string;
}

export interface PassportData {
  isDemo: boolean;
  year: number;
  profile: PassportProfile;
  stats: PassportStats;
  identity: CreativeIdentity;
  projects: ProjectItem[];
  monthlyActivity: MonthlyActivity[];
  promptJourney: PromptJourney;
  tools: ToolItem[];
  futureGoals: FutureGoal[];
  internship?: InternshipJourney;
  closingNote: string;
}

export interface AchievementStamp {
  id: string;
  title: string;
  stampCode: string;
  description: string;
  criteriaText: string;
  earned: boolean;
  progressLabel: string;
}

export function evaluateAchievements(data: PassportData): AchievementStamp[] {
  const shippedCount = data.projects.filter((p) => p.status === 'Shipped').length;
  const effectiveShipped = Math.max(data.stats.appsShipped, shippedCount);
  const categoriesCount = new Set(data.projects.map((p) => p.category.trim().toLowerCase())).size;
  const toolsCount = data.tools.length;

  return [
    {
      id: 'first-project',
      title: 'FIRST PROJECT',
      stampCode: 'BP-01',
      description: 'Took the first spark from idea to working build.',
      criteriaText: 'Requires at least 1 app built or 1 project recorded',
      earned: data.stats.appsBuilt >= 1 || data.projects.length >= 1,
      progressLabel: `${Math.max(data.stats.appsBuilt, data.projects.length)} / 1 built`,
    },
    {
      id: 'builder-in-action',
      title: 'BUILDER IN ACTION',
      stampCode: 'BP-02',
      description: 'Maintained momentum across multiple builds and iterations.',
      criteriaText: 'Requires at least 5 apps built',
      earned: data.stats.appsBuilt >= 5,
      progressLabel: `${data.stats.appsBuilt} / 5 apps`,
    },
    {
      id: 'creative-thinker',
      title: 'CREATIVE THINKER',
      stampCode: 'BP-03',
      description: 'Explored rich ideas through sustained prompting and dialogue.',
      criteriaText: 'Requires at least 500 prompts written',
      earned: data.stats.promptsWritten >= 500,
      progressLabel: `${data.stats.promptsWritten.toLocaleString()} / 500 prompts`,
    },
    {
      id: 'app-shipper',
      title: 'APP SHIPPER',
      stampCode: 'BP-04',
      description: 'Crossed the finish line and shipped finished applications.',
      criteriaText: 'Requires at least 3 shipped apps',
      earned: effectiveShipped >= 3,
      progressLabel: `${effectiveShipped} / 3 shipped`,
    },
    {
      id: 'consistent-builder',
      title: 'CONSISTENT BUILDER',
      stampCode: 'BP-05',
      description: 'Showed up week after week to refine craft and ship.',
      criteriaText: 'Requires at least 100 active days',
      earned: data.stats.daysActive >= 100,
      progressLabel: `${data.stats.daysActive} / 100 days`,
    },
    {
      id: 'master-explorer',
      title: 'MASTER EXPLORER',
      stampCode: 'BP-06',
      description: 'Ventured across diverse categories and technical stacks.',
      criteriaText: 'Requires 3+ project categories and 5+ tools',
      earned: categoriesCount >= 3 && toolsCount >= 5,
      progressLabel: `${categoriesCount} categories · ${toolsCount} tools`,
    },
  ];
}

export type ValidationResult =
  | { valid: true; data: PassportData }
  | { valid: false; errors: string[] };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isNonEmptyString = (v: unknown): v is string =>
  typeof v === 'string' && v.trim().length > 0;

const isNonNegativeNumber = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0;

export function validatePassportData(raw: unknown): ValidationResult {
  const errors: string[] = [];

  if (!isRecord(raw)) {
    return { valid: false, errors: ['Root JSON value must be an object.'] };
  }

  if (typeof raw.year !== 'number' || raw.year < 2000 || raw.year > 2100) {
    errors.push('Field "year" must be a valid year between 2000 and 2100.');
  }

  if (!isRecord(raw.profile)) {
    errors.push('Missing or invalid "profile" object.');
  } else {
    if (!isNonEmptyString(raw.profile.name)) errors.push('"profile.name" is required.');
    if (!isNonEmptyString(raw.profile.role)) errors.push('"profile.role" is required.');
  }

  if (!isRecord(raw.stats)) {
    errors.push('Missing or invalid "stats" object.');
  } else {
    const statKeys: (keyof PassportStats)[] = [
      'appsBuilt',
      'appsShipped',
      'promptsWritten',
      'tokensGenerated',
      'projectsCompleted',
      'daysActive',
    ];
    for (const key of statKeys) {
      if (!isNonNegativeNumber(raw.stats[key])) {
        errors.push(`"stats.${key}" must be a non-negative number.`);
      }
    }
  }

  if (!isRecord(raw.identity)) {
    errors.push('Missing or invalid "identity" object.');
  } else {
    if (!isNonEmptyString(raw.identity.personality)) {
      errors.push('"identity.personality" is required.');
    }
    if (!isNonEmptyString(raw.identity.creativeStrength)) {
      errors.push('"identity.creativeStrength" is required.');
    }
  }

  if (!Array.isArray(raw.projects)) {
    errors.push('"projects" must be an array.');
  } else {
    raw.projects.forEach((p, i) => {
      if (!isRecord(p) || !isNonEmptyString(p.name)) {
        errors.push(`"projects[${i}].name" must be a non-empty string.`);
      }
    });
  }

  if (!Array.isArray(raw.monthlyActivity) || raw.monthlyActivity.length === 0) {
    errors.push('"monthlyActivity" must be a non-empty array.');
  }

  if (!isRecord(raw.promptJourney)) {
    errors.push('Missing or invalid "promptJourney" object.');
  }

  if (!Array.isArray(raw.tools)) {
    errors.push('"tools" must be an array.');
  }

  if (!Array.isArray(raw.futureGoals)) {
    errors.push('"futureGoals" must be an array.');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const parsed = raw as unknown as PassportData;
  return {
    valid: true,
    data: {
      ...parsed,
      isDemo: Boolean(parsed.isDemo),
      closingNote:
        typeof parsed.closingNote === 'string' && parsed.closingNote.trim()
          ? parsed.closingNote
          : 'Every prototype was a stepping stone. Onward to the next chapter of creation.',
    },
  };
}
