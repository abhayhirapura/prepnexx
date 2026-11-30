const axios = require('axios');
const path = require('path');
const dotenv = require('dotenv');

// Ensure dotenv is reloaded dynamically
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Maps language names to JDoodle Language Codes and Version Indexes
 */
const getJDoodleLangConfig = (lang) => {
  const normalized = (lang || '').toLowerCase().trim();
  const mapping = {
    'c': { language: 'c', versionIndex: '5' },
    'cpp': { language: 'cpp17', versionIndex: '1' },
    'c++': { language: 'cpp17', versionIndex: '1' },
    'c++17': { language: 'cpp17', versionIndex: '1' },
    'java': { language: 'java', versionIndex: '4' },
    'python': { language: 'python3', versionIndex: '4' },
    'python3': { language: 'python3', versionIndex: '4' },
    'javascript': { language: 'nodejs', versionIndex: '4' },
    'js': { language: 'nodejs', versionIndex: '4' },
    'nodejs': { language: 'nodejs', versionIndex: '4' },
    'typescript': { language: 'typescript', versionIndex: '0' },
    'ts': { language: 'typescript', versionIndex: '0' },
    'go': { language: 'go', versionIndex: '4' },
    'csharp': { language: 'csharp', versionIndex: '3' },
    'cs': { language: 'csharp', versionIndex: '3' },
    'rust': { language: 'rust', versionIndex: '4' },
    'php': { language: 'php', versionIndex: '4' },
    'ruby': { language: 'ruby', versionIndex: '4' }
  };
  return Object.hasOwn(mapping, normalized) ? mapping[normalized] : null;
};

/**
 * Wraps LeetCode-style solution classes with an executable main driver
 */
const wrapCodeIfNeeded = (code, language, problemSlug = '') => {
  const norm = (language || '').toLowerCase().trim();
  const trimmed = (code || '').trim();
  const slug = (problemSlug || '').toLowerCase().trim();

  // JAVA WRAPPER
  if (norm === 'java') {
    // If user code ALREADY has a main method, run directly
    if (trimmed.includes('public static void main') || trimmed.includes('static void main')) {
      return code;
    }

    // LeetCode class Solution wrapper
    if (trimmed.includes('class Solution')) {
      // Problem-specific or method-specific drivers
      if (slug === 'two-sum' || trimmed.includes('twoSum')) {
        return `import java.util.*;

${code}

public class Main {
    public static void main(String[] args) {
        try {
            Solution solution = new Solution();
            Scanner input = new Scanner(System.in);
            String[] values = input.nextLine().replaceAll("[^0-9, -]", "").split(",");
            int[] nums = Arrays.stream(values).map(String::trim).mapToInt(Integer::parseInt).toArray();
            int target = input.nextInt();
            int[] result = solution.twoSum(nums, target);
            if (result != null) {
                System.out.println(Arrays.toString(result));
            } else {
                System.out.println("null");
            }
        } catch (Exception e) {
            e.printStackTrace(System.err);
        }
    }
}`;
      }

      if (slug === 'valid-parentheses' || trimmed.includes('isValid')) {
        return `import java.util.*;

${code}

public class Main {
    public static void main(String[] args) {
        try {
            Solution solution = new Solution();
            String s = new Scanner(System.in).nextLine();
            boolean result = solution.isValid(s);
            System.out.println(result);
        } catch (Exception e) {
            e.printStackTrace(System.err);
        }
    }
}`;
      }

      // Generic Solution wrapper
      return `import java.util.*;

${code}

public class Main {
    public static void main(String[] args) {
        try {
            Solution solution = new Solution();
            System.out.println("[PrepNex Engine] Solution class loaded successfully.");
        } catch (Exception e) {
            e.printStackTrace(System.err);
        }
    }
}`;
    }

    // If code has no class Solution and no class Main
    if (!trimmed.includes('class Main') && !trimmed.includes('public class')) {
      return `import java.util.*;

public class Main {
    public static void main(String[] args) {
        ${code}
    }
}`;
    }
  }

  // PYTHON WRAPPER
  if (norm === 'python' || norm === 'python3') {
    if (/^def twoSum\(/m.test(trimmed) && slug === 'two-sum' && !trimmed.includes('if __name__')) {
      return `${code}

import json
print(json.dumps(twoSum(json.loads(input()), int(input()))))
`;
    }
    if (trimmed.includes('class Solution') && !trimmed.includes('if __name__') && !trimmed.includes('Solution()')) {
      if (slug === 'two-sum' || trimmed.includes('twoSum')) {
        return `${code}

if __name__ == '__main__':
    try:
        solution = Solution()
        import json
        result = solution.twoSum(json.loads(input()), int(input()))
        print(result)
    except Exception as e:
        import sys
        print(e, file=sys.stderr)
`;
      }
      if (slug === 'valid-parentheses' || trimmed.includes('isValid')) {
        return `${code}

if __name__ == '__main__':
    try:
        solution = Solution()
        result = solution.isValid(input())
        print(str(result).lower())
    except Exception as e:
        import sys
        print(e, file=sys.stderr)
`;
      }
    }
  }

  // CPP / C WRAPPER
  if (norm === 'cpp' || norm === 'c++' || norm === 'cpp17' || norm === 'c') {
    if (!trimmed.includes('int main(') && !trimmed.includes('void main(')) {
      if (trimmed.includes('class Solution')) {
        return `#include <iostream>
#include <vector>
#include <string>
#include <unordered_map>
#include <map>
#include <algorithm>
#include <sstream>

using namespace std;

${code}

int main() {
    try {
        Solution solution;
        string line;
        getline(cin, line);
        ${slug === 'valid-parentheses' ? 'cout << boolalpha << solution.isValid(line) << endl;' : `for (char& ch : line) if (ch == '[' || ch == ']' || ch == ',') ch = ' ';
        istringstream values(line);
        vector<int> nums;
        for (int n; values >> n;) nums.push_back(n);
        int target;
        cin >> target;
        vector<int> result = solution.twoSum(nums, target);
        if (result.size() == 2) cout << "[" << result[0] << "," << result[1] << "]" << endl;`}
    } catch (...) {
        cerr << "Runtime Exception Occurred" << endl;
    }
    return 0;
}
`;
      }
    }
  }

  // JAVASCRIPT WRAPPER
  if (norm === 'javascript' || norm === 'js' || norm === 'nodejs') {
    if (['two-sum', 'valid-parentheses'].includes(slug) && !trimmed.includes('console.log(') &&
        /\b(twoSum|isValid)\b/.test(trimmed)) {
      const argumentsFromStdin = slug === 'valid-parentheses' ? 'line' : 'JSON.parse(line), Number(target)';
      const method = slug === 'valid-parentheses' ? 'isValid' : 'twoSum';
      return `${code}

{
    const [line, target] = require('fs').readFileSync(0, 'utf8').trimEnd().split('\\n');
    const result = typeof ${method} === 'function'
        ? ${method}(${argumentsFromStdin})
        : new Solution().${method}(${argumentsFromStdin});
    console.log(JSON.stringify(result));
}`;
    }
  }

  return code;
};

/**
 * Run Code using real JDoodle API endpoint
 */
const executionError = (message, statusCode) => Object.assign(new Error(message), { statusCode, expose: true });

const runCodeStandalone = async (code, language, stdin = '', problemSlug = '') => {
  // Always refresh process.env values from backend/.env
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });

  if (typeof code !== 'string' || !code.trim() || code.length > 100000 ||
      typeof language !== 'string' || typeof stdin !== 'string' || stdin.length > 100000 ||
      typeof problemSlug !== 'string' || problemSlug.length > 160) {
    throw executionError('Invalid source code, language, or input.', 400);
  }
  const langConfig = getJDoodleLangConfig(language);
  const clientId = (process.env.JDOODLE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.JDOODLE_CLIENT_SECRET || '').trim();
  const apiUrl = (process.env.JDOODLE_API_URL || 'https://api.jdoodle.com/v1/execute').trim();

  const finalScript = wrapCodeIfNeeded(code, language, problemSlug);

  if (!langConfig) throw executionError('Unsupported programming language.', 400);
  if (!clientId || !clientSecret || [clientId, clientSecret].some(value => value.includes('placeholder'))) {
    throw executionError('JDoodle is not configured.', 503);
  }

  try {
    const payload = {
      clientId,
      clientSecret,
      script: finalScript,
      language: langConfig.language,
      versionIndex: langConfig.versionIndex,
      stdin: stdin
    };


    const endpoint = new URL(apiUrl);
    if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password) {
      throw executionError('JDoodle endpoint configuration is invalid.', 503);
    }
    const response = await axios.post(endpoint.href, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 12000, maxRedirects: 0, maxContentLength: 1000000
    });

    const data = response.data;
    if (!data || (typeof data.output !== 'string' && !data.error)) {
      throw executionError('JDoodle returned an invalid response.', 502);
    }
    const providerStatus = Number(data.statusCode);
    if (providerStatus === 429) throw executionError('JDoodle usage limit reached. Try again later.', 429);
    if (providerStatus === 401 || providerStatus === 403) throw executionError('JDoodle credentials or permissions need attention.', 503);
    if (providerStatus >= 500) throw executionError('JDoodle is temporarily unavailable.', 502);
    console.log(`[JDoodle Service] Response received from JDoodle. Status Code:`, data.statusCode);

    const rawOutput = data.output || '';
    const outputText = rawOutput.trim();
    const hasErrorKey = data.error && String(data.error).length > 0;
    const isBadStatus = data.statusCode && data.statusCode !== 200;

    // Categorize Time Limit Exceeded vs Compilation Error vs Runtime Error vs Accepted
    const isTimeoutErr = outputText.includes('Time Limit Exceeded') ||
      outputText.includes('CPU time limit exceeded') ||
      outputText.includes('Execution Timed Out');

    const isCompilationErr = !isTimeoutErr && (isBadStatus || 
      outputText.includes('error:') || 
      outputText.includes('cannot find symbol') || 
      outputText.includes('class, interface, or enum expected') ||
      outputText.includes('Compilation error') || outputText.includes('SyntaxError:'));

    const isRuntimeErr = !isTimeoutErr && !isCompilationErr && (
      hasErrorKey ||
      outputText.includes('Exception in thread') ||
      outputText.includes('java.lang.') ||
      outputText.includes('Traceback (most recent call last):') ||
      outputText.includes('Segmentation fault')
    );

    const isMemoryErr = /memory limit exceeded|out of memory/i.test(outputText);
    let status = 'ACCEPTED';
    if (isTimeoutErr) {
      status = 'TIME LIMIT EXCEEDED';
    } else if (isMemoryErr) {
      status = 'MEMORY LIMIT EXCEEDED';
    } else if (isCompilationErr) {
      status = 'COMPILATION ERROR';
    } else if (isRuntimeErr) {
      status = 'RUNTIME ERROR';
    }

    const cpuTimeSec = parseFloat(data.cpuTime || 0);
    const executionTimeMs = Math.round(cpuTimeSec * 1000);
    const memoryKb = parseInt(data.memory || 0);

    return {
      success: status === 'ACCEPTED',
      status: status,
      stdout: status === 'ACCEPTED' ? outputText : '',
      stderr: status !== 'ACCEPTED' ? (data.error || outputText) : '',
      compile_output: isCompilationErr ? outputText : '',
      output: rawOutput,
      error: data.error || null,
      statusCode: data.statusCode || 200,
      memory: data.memory || '0',
      cpuTime: data.cpuTime || '0',
      executionTime: executionTimeMs,
      memoryUsage: memoryKb
    };

  } catch (err) {
    if (err.expose) throw err;
    const status = err.response?.status;
    console.warn('JDoodle request failed:', status || err.code || err.name);
    if (status === 429) throw executionError('JDoodle usage limit reached. Try again later.', 429);
    if (status === 401 || status === 403) throw executionError('JDoodle credentials or permissions need attention.', 503);
    throw executionError('Unable to reach JDoodle. Try again later.', 502);
  }
};

module.exports = {
  runCodeStandalone,
  getJDoodleLangConfig,
  wrapCodeIfNeeded
};
