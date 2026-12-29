import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const sourceRoot = path.resolve('src');
const sourceFiles = [];

function collect(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) collect(absolutePath);
    else if (/\.(ts|tsx)$/.test(entry.name)) sourceFiles.push(absolutePath);
  }
}

collect(sourceRoot);
const failures = [];

for (const filePath of sourceFiles) {
  const sourceText = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true,
    filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

  for (const diagnostic of sourceFile.parseDiagnostics) {
    failures.push(`${path.relative(process.cwd(), filePath)}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')}`);
  }

  function inspect(node) {
    if (node.kind === ts.SyntaxKind.AnyKeyword) {
      failures.push(`${path.relative(process.cwd(), filePath)}: explicit any type is not allowed`);
    }

    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const specifier = node.moduleSpecifier;
      if (specifier && ts.isStringLiteral(specifier) && specifier.text.startsWith('.')) {
        const basePath = path.resolve(path.dirname(filePath), specifier.text);
        const candidates = [basePath, `${basePath}.ts`, `${basePath}.tsx`, `${basePath}.js`, path.join(basePath, 'index.ts'), path.join(basePath, 'index.tsx')];
        if (!candidates.some((candidate) => fs.existsSync(candidate))) {
          failures.push(`${path.relative(process.cwd(), filePath)}: unresolved import ${specifier.text}`);
        }
      }
    }

    if ((ts.isPropertyAccessExpression(node) && ['dangerouslySetInnerHTML', 'innerHTML', 'outerHTML'].includes(node.name.text))
      || (ts.isIdentifier(node) && ['dangerouslySetInnerHTML', 'innerHTML', 'outerHTML'].includes(node.text))) {
      failures.push(`${path.relative(process.cwd(), filePath)}: unsafe HTML DOM API is not allowed`);
    }
    ts.forEachChild(node, inspect);
  }

  inspect(sourceFile);

  if (/\b(?:eval)\s*\(|new\s+Function\s*\(/.test(sourceText)) {
    failures.push(`${path.relative(process.cwd(), filePath)}: dynamic code execution pattern detected`);
  }
}

if (failures.length) {
  console.error(`Source checks failed (${failures.length} issue(s)):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Source checks passed: ${sourceFiles.length} TypeScript files parsed; relative imports resolved; no explicit any or unsafe HTML injection APIs found.`);
}
