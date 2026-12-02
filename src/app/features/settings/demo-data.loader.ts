import type { updateDemoData } from './demo-data.local';

export const loadDemoData: (() => Promise<{ updateDemoData: typeof updateDemoData }>) | null = null;
