/**
 * Gemini AI Service
 * 
 * Integrates Google's Gemini 2.5 Flash model for generating
 * intelligent solution suggestions for campus issues.
 */

import { createParser } from 'eventsource-parser';
import type { Issue, IssueCategory } from '@/types/types';

const GEMINI_API_URL = 'https://api-integrations.appmedo.com/app-87kybxnduewx/api-rLob8RdzAOl9/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse';
const APP_ID = import.meta.env.VITE_APP_ID || 'app-87kybxnduewx';

interface GeminiMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      role: string;
      parts: Array<{ text: string }>;
    };
    finishReason?: string;
  }>;
}

/**
 * Generate a detailed prompt for the AI based on the issue
 */
function generateIssuePrompt(issue: Issue): string {
  const categoryContext = getCategoryContext(issue.category);
  
  return `You are an expert campus facilities manager and problem solver. Analyze the following campus issue and provide a detailed, actionable solution.

**Issue Details:**
- Title: ${issue.title}
- Category: ${issue.category}
- Priority: ${issue.priority}
- Description: ${issue.description}
- Location: ${issue.location.building || 'Not specified'}${issue.location.room ? `, Room ${issue.location.room}` : ''}

**Context:** ${categoryContext}

**Please provide:**
1. **Root Cause Analysis**: Identify the likely cause of this issue
2. **Immediate Actions**: Steps that can be taken right away to address the problem
3. **Long-term Solution**: Permanent fix to prevent recurrence
4. **Safety Considerations**: Any safety precautions that should be taken
5. **Estimated Resolution Time**: How long this issue typically takes to resolve
6. **Required Resources**: Personnel, tools, or materials needed

Format your response in clear, numbered sections with actionable steps. Be specific and practical.`;
}

/**
 * Get context information based on issue category
 */
function getCategoryContext(category: IssueCategory): string {
  const contexts: Record<IssueCategory, string> = {
    equipment: 'This is an equipment malfunction or failure. Consider technical specifications, maintenance history, and replacement options.',
    safety: 'This is a safety concern that requires immediate attention. Prioritize student and staff safety, compliance with regulations, and risk mitigation.',
    infrastructure: 'This is an infrastructure problem affecting campus facilities. Consider structural integrity, building codes, and long-term maintenance.',
    cleanliness: 'This is a cleanliness or hygiene issue. Consider sanitation standards, health regulations, and maintenance schedules.',
  };
  return contexts[category];
}

/**
 * Generate AI solution suggestion for an issue
 */
export async function generateIssueSolution(
  issue: Issue,
  onProgress?: (text: string) => void
): Promise<string> {
  const prompt = generateIssuePrompt(issue);
  
  const messages: GeminiMessage[] = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-App-Id': APP_ID,
      },
      body: JSON.stringify({
        contents: messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    let fullText = '';
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    const parser = createParser({
      onEvent: (event) => {
        try {
          const data: GeminiResponse = JSON.parse(event.data);
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          
          if (text) {
            fullText += text;
            if (onProgress) {
              onProgress(fullText);
            }
          }
        } catch (error) {
          console.error('Error parsing SSE event:', error);
        }
      },
    });

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value, { stream: true });
      parser.feed(chunk);
    }

    if (!fullText) {
      throw new Error('No response generated from AI');
    }

    return fullText;
  } catch (error) {
    console.error('Error generating AI solution:', error);
    throw error;
  }
}

/**
 * Generate a quick summary suggestion (non-streaming)
 */
export async function generateQuickSuggestion(issue: Issue): Promise<string> {
  const prompt = `Provide a brief 2-3 sentence suggestion for resolving this campus issue:
Title: ${issue.title}
Category: ${issue.category}
Description: ${issue.description}

Be concise and actionable.`;

  const messages: GeminiMessage[] = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-App-Id': APP_ID,
      },
      body: JSON.stringify({
        contents: messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    let fullText = '';
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    const parser = createParser({
      onEvent: (event) => {
        try {
          const data: GeminiResponse = JSON.parse(event.data);
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            fullText += text;
          }
        } catch (error) {
          console.error('Error parsing SSE event:', error);
        }
      },
    });

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value, { stream: true });
      parser.feed(chunk);
    }

    return fullText || 'Unable to generate suggestion at this time.';
  } catch (error) {
    console.error('Error generating quick suggestion:', error);
    return 'Unable to generate suggestion. Please try again later.';
  }
}

/**
 * Analyze issue priority using AI
 */
export async function analyzeIssuePriority(
  title: string,
  description: string,
  category: IssueCategory
): Promise<{ priority: string; reasoning: string }> {
  const prompt = `Analyze this campus issue and determine its priority level (low, medium, high, or critical).

Title: ${title}
Category: ${category}
Description: ${description}

Respond in JSON format:
{
  "priority": "low|medium|high|critical",
  "reasoning": "Brief explanation of why this priority was assigned"
}`;

  const messages: GeminiMessage[] = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-App-Id': APP_ID,
      },
      body: JSON.stringify({
        contents: messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    let fullText = '';
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    const parser = createParser({
      onEvent: (event) => {
        try {
          const data: GeminiResponse = JSON.parse(event.data);
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            fullText += text;
          }
        } catch (error) {
          console.error('Error parsing SSE event:', error);
        }
      },
    });

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value, { stream: true });
      parser.feed(chunk);
    }

    // Extract JSON from markdown code blocks if present
    const jsonMatch = fullText.match(/```json\s*([\s\S]*?)\s*```/) || fullText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0];
      return JSON.parse(jsonStr);
    }

    return {
      priority: 'medium',
      reasoning: 'Unable to analyze priority automatically',
    };
  } catch (error) {
    console.error('Error analyzing priority:', error);
    return {
      priority: 'medium',
      reasoning: 'Error during priority analysis',
    };
  }
}
