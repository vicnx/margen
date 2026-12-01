import type { updateDemoData } from './demo-data.mock';

export const loadDemoData: (() => Promise<{ updateDemoData: typeof updateDemoData }>) | null = null;
