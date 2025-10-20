import OpenAI from 'openai';
import type { CodeIssue } from '@/types/github';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Generate a comprehensive PR summary using GPT-3.5-turbo (cost-effective)
 */
export async function generatePRSummary(
  diff: string,
  prTitle: string,
  prBody: string | null
): Promise<string> {
  const prompt = `You are an expert code reviewer. Generate a comprehensive summary of this pull request.

PR Title: ${prTitle}
${prBody ? `PR Description: ${prBody}` : ''}

Changes:
${diff.substring(0, 8000)} ${diff.length > 8000 ? '... (truncated)' : ''}

Provide:
1. **High-level walkthrough**: A brief overview of what this PR does
2. **File-by-file summary**: A markdown table with columns: File, Changes Summary
3. **Release notes categorization**: 
   - 🚨 Breaking Changes (if any)
   - ✨ New Features (if any)
   - 🐛 Bug Fixes (if any)
   - 📝 Documentation (if any)
   - 🔧 Maintenance/Refactoring (if any)

Format the response in clear markdown.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1500,
    });

    return response.choices[0]?.message?.content || 'Unable to generate summary';
  } catch (error) {
    console.error('Error generating PR summary:', error);
    throw new Error('Failed to generate PR summary');
  }
}

/**
 * Review a code chunk and identify significant issues using GPT-4
 */
export async function reviewCodeChunk(
  filename: string,
  patch: string,
  context: string
): Promise<CodeIssue[]> {
  const prompt = `You are an expert code reviewer. Review this code change and identify ONLY significant issues.

File: ${filename}
PR Context: ${context}

Code changes:
\`\`\`diff
${patch.substring(0, 3000)}
\`\`\`

Focus on:
- **Logic issues**: Bugs, incorrect algorithms, edge cases
- **Security vulnerabilities**: SQL injection, XSS, authentication issues, etc.
- **Performance problems**: Inefficient algorithms, memory leaks, unnecessary computations
- **Error handling**: Missing try-catch, unhandled promises, improper error propagation
- **Best practices**: Violations of DRY, SOLID, KISS principles
- **Data races**: Concurrency issues, race conditions
- **Consistency**: Code style inconsistencies that affect readability

DO NOT comment on:
- Minor style issues (spacing, semicolons, etc.)
- Missing documentation/comments
- Trivial naming suggestions
- Personal preferences

Return ONLY a JSON object with this structure:
{
  "issues": [
    {"line": <line_number>, "comment": "<detailed explanation>"},
    ...
  ]
}

If no significant issues are found, return: {"issues": []}

Be strict - only report issues that genuinely affect code quality, security, or maintainability.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a thorough code reviewer focused on identifying significant issues. Return only valid JSON.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.2,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content || '{"issues": []}';

    try {
      const parsed = JSON.parse(content);
      return (parsed.issues || []) as CodeIssue[];
    } catch {
      console.error('Failed to parse OpenAI response:', content);
      return [];
    }
  } catch (error) {
    console.error('Error reviewing code chunk:', error);
    // Don't throw - just return empty array to continue with other files
    return [];
  }
}

/**
 * Answer a question about code using GPT-4
 */
export async function answerQuestion(
  question: string,
  codeContext: string,
  filename?: string
): Promise<string> {
  const prompt = `You are a helpful code review assistant. Answer this question about the code.

${filename ? `File: ${filename}` : ''}
Question: ${question}

Code context:
\`\`\`
${codeContext.substring(0, 4000)}
\`\`\`

Provide a clear, concise, and helpful answer. Include code examples if relevant.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful and knowledgeable code review assistant.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.5,
      max_tokens: 1000,
    });

    return response.choices[0]?.message?.content || 'Unable to answer question';
  } catch (error) {
    console.error('Error answering question:', error);
    throw new Error('Failed to answer question');
  }
}

/**
 * Check if OpenAI API is configured
 */
export function isConfigured(): boolean {
  return !!process.env.OPENAI_API_KEY;
}
