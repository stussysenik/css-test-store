#!/usr/bin/env node
/**
 * css-test CLI
 *
 * Usage:
 *   css-test compose "The red highlight overlaps the text"
 *   css-test compose "Button background is #ff0000" --framework playwright
 *   css-test interpret "Modal is visible in viewport"
 */

import { compose, interpret } from './composer/index.js';
import type { TargetFramework } from './composer/templates.js';

interface CliArgs {
  command: string;
  input: string;
  framework: TargetFramework;
  url?: string;
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    command: argv[0] || 'help',
    input: '',
    framework: 'vitest',
  };

  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--framework' || arg === '-f') {
      args.framework = argv[++i] as TargetFramework;
    } else if (arg === '--url' || arg === '-u') {
      args.url = argv[++i];
    } else if (!arg.startsWith('-')) {
      if (!args.command || args.command === 'help') {
        args.command = arg;
      } else {
        args.input += (args.input ? ' ' : '') + arg;
      }
    }
  }

  return args;
}

function printHelp(): void {
  console.log(`
css-test-store — generative CSS test store

Commands:
  compose <description>   Generate test code from natural language
  interpret <description> Parse NL into structured intent (JSON)

Options:
  --framework, -f   Target framework: vitest (default), playwright, jest
  --url, -u         URL to navigate to (for E2E tests)

Examples:
  css-test compose "The red highlight overlaps the text"
  css-test compose "Button background is #ff0000" -f playwright
  css-test compose "Modal is visible" --url https://mysite.com
  css-test interpret "Tooltip stacks above button"
`);
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));

  if (args.command === 'help' || !args.command || !args.input) {
    printHelp();
    return;
  }

  switch (args.command) {
    case 'compose': {
      const result = compose(args.input, {
        framework: args.framework,
        url: args.url,
      });
      console.log(result.code);
      break;
    }

    case 'interpret': {
      const intent = interpret(args.input);
      console.log(JSON.stringify(intent, null, 2));
      break;
    }

    default:
      console.error(`Unknown command: ${args.command}`);
      printHelp();
      process.exit(1);
  }
}

main();
