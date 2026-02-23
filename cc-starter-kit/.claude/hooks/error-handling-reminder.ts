#!/usr/bin/env node
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

interface HookInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: string;
}

function getFileCategory(filePath: string): 'backend' | 'frontend' | 'database' | 'other' {
    if (filePath.includes('/frontend/') ||
        filePath.includes('/client/') ||
        filePath.includes('/src/components/') ||
        filePath.includes('/src/features/') ||
        filePath.includes('/src/pages/') ||
        filePath.includes('/src/views/')) return 'frontend';

    if (filePath.includes('/src/controllers/') ||
        filePath.includes('/src/services/') ||
        filePath.includes('/src/routes/') ||
        filePath.includes('/src/api/') ||
        filePath.includes('/server/') ||
        filePath.includes('/backend/')) return 'backend';

    if (filePath.includes('/database/') ||
        filePath.includes('/prisma/') ||
        filePath.includes('/migrations/') ||
        filePath.includes('/db/')) return 'database';

    return 'other';
}

function shouldCheckErrorHandling(filePath: string): boolean {
    if (filePath.match(/\.(test|spec)\.(ts|tsx|js|jsx)$/)) return false;
    if (filePath.match(/\.(config|d)\.(ts|tsx|js)$/)) return false;
    if (filePath.includes('types/')) return false;
    if (filePath.includes('.styles.')) return false;
    return filePath.match(/\.(ts|tsx|js|jsx)$/) !== null;
}

function analyzeFileContent(filePath: string): {
    hasTryCatch: boolean;
    hasAsync: boolean;
    hasDbOps: boolean;
    hasController: boolean;
    hasApiCall: boolean;
} {
    if (!existsSync(filePath)) {
        return { hasTryCatch: false, hasAsync: false, hasDbOps: false, hasController: false, hasApiCall: false };
    }

    const content = readFileSync(filePath, 'utf-8');

    return {
        hasTryCatch: /try\s*\{/.test(content),
        hasAsync: /async\s+/.test(content),
        hasDbOps: /prisma\.|findMany|findUnique|create\(|update\(|delete\(|\.query\(|\.execute\(/i.test(content),
        hasController: /export class.*Controller|router\.|app\.(get|post|put|delete|patch)/.test(content),
        hasApiCall: /fetch\(|axios\.|apiClient\.|\.get\(|\.post\(/i.test(content),
    };
}

async function main() {
    try {
        const input = readFileSync(0, 'utf-8');
        const data: HookInput = JSON.parse(input);

        const { session_id } = data;
        const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();

        const cacheDir = join(projectDir, '.claude', 'tsc-cache', session_id);
        const trackingFile = join(cacheDir, 'edited-files.log');

        if (!existsSync(trackingFile)) {
            process.exit(0);
        }

        const trackingContent = readFileSync(trackingFile, 'utf-8');
        const editedFiles = trackingContent
            .trim()
            .split('\n')
            .filter(line => line.length > 0)
            .map(line => {
                const parts = line.split(':');
                return { timestamp: parts[0], path: parts[1], repo: parts[2] };
            });

        if (editedFiles.length === 0) {
            process.exit(0);
        }

        const categories = {
            backend: [] as string[],
            frontend: [] as string[],
            database: [] as string[],
            other: [] as string[],
        };

        const analysisResults: Array<{
            path: string;
            category: string;
            analysis: ReturnType<typeof analyzeFileContent>;
        }> = [];

        for (const file of editedFiles) {
            if (!shouldCheckErrorHandling(file.path)) continue;

            const category = getFileCategory(file.path);
            categories[category].push(file.path);

            const analysis = analyzeFileContent(file.path);
            analysisResults.push({ path: file.path, category, analysis });
        }

        const needsAttention = analysisResults.some(
            ({ analysis }) =>
                analysis.hasTryCatch ||
                analysis.hasAsync ||
                analysis.hasDbOps ||
                analysis.hasController ||
                analysis.hasApiCall
        );

        if (!needsAttention) {
            process.exit(0);
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('ERROR HANDLING SELF-CHECK');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        if (categories.backend.length > 0) {
            const backendFiles = analysisResults.filter(f => f.category === 'backend');
            const hasTryCatch = backendFiles.some(f => f.analysis.hasTryCatch);
            const hasDbOps = backendFiles.some(f => f.analysis.hasDbOps);
            const hasController = backendFiles.some(f => f.analysis.hasController);

            console.log('Backend Changes Detected');
            console.log(`   ${categories.backend.length} file(s) edited\n`);

            if (hasTryCatch) {
                console.log('   ? Did you add proper error logging in catch blocks?');
            }
            if (hasDbOps) {
                console.log('   ? Are database operations wrapped in error handling?');
            }
            if (hasController) {
                console.log('   ? Do controllers return proper error responses?');
            }

            console.log('\n   Best Practice:');
            console.log('      - Log errors with enough context to debug');
            console.log('      - Return appropriate HTTP status codes');
            console.log('      - Never swallow errors silently\n');
        }

        if (categories.frontend.length > 0) {
            const frontendFiles = analysisResults.filter(f => f.category === 'frontend');
            const hasApiCall = frontendFiles.some(f => f.analysis.hasApiCall);
            const hasTryCatch = frontendFiles.some(f => f.analysis.hasTryCatch);

            console.log('Frontend Changes Detected');
            console.log(`   ${categories.frontend.length} file(s) edited\n`);

            if (hasApiCall) {
                console.log('   ? Do API calls show user-friendly error messages?');
            }
            if (hasTryCatch) {
                console.log('   ? Are errors displayed to the user?');
            }

            console.log('\n   Best Practice:');
            console.log('      - Show user-friendly error messages');
            console.log('      - Use error boundaries for component errors');
            console.log('      - Handle loading and error states\n');
        }

        if (categories.database.length > 0) {
            console.log('Database Changes Detected');
            console.log(`   ${categories.database.length} file(s) edited\n`);
            console.log('   ? Did you verify schema against column names?');
            console.log('   ? Are migrations tested?\n');
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('TIP: Disable with SKIP_ERROR_REMINDER=1');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        process.exit(0);
    } catch (err) {
        process.exit(0);
    }
}

main().catch(() => process.exit(0));
