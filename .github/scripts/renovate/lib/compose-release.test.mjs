import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { findRenovateComposePath, validateRenovatePrTitle } from '../../github/lib/renovate-pr-title.mjs';
import {
  discoverCurrentComposeFiles,
  parseCompose,
  runPostUpgrade,
  validateCurrentManifest,
} from './compose-release.mjs';

const frontend = {
  depType: 'frontend',
  depName: 'yin2hao/mylibs-frontend',
  currentValue: '1.13.0',
  newValue: '1.13.1',
};
const backend = {
  depType: 'backend',
  depName: 'yin2hao/mylibs-backend',
  currentValue: '1.13.1',
  newValue: '1.13.2',
};

function createRepository(t, application = 'Mylibs') {
  const root = mkdtempSync(path.join(tmpdir(), 'compose-release-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const app = path.join(root, 'apps', application);
  const source = path.join(app, '1.13.1-1');
  mkdirSync(source, { recursive: true });
  writeFileSync(path.join(source, 'data.yml'), 'additionalProperties: {}\n');
  const sourcePath = path.join(source, 'docker-compose.yml');
  writeFileSync(sourcePath, `services:
  backend:
    image: yin2hao/mylibs-backend:1.13.1
  frontend:
    image: yin2hao/mylibs-frontend:1.13.0
`);
  return { root, app, sourcePath };
}

test('运行时配置保留 Mylibs 的标题大小写，并排除源 Compose 提交', (t) => {
  const { root } = createRepository(t);
  const repository = path.resolve(import.meta.dirname, '../../../..');
  mkdirSync(path.join(root, '.github'));
  for (const file of ['renovate.json', '.github/renovate-global.json']) {
    copyFileSync(path.join(repository, file), path.join(root, file));
  }
  const output = path.join(root, 'runtime.json');
  execFileSync(process.execPath, [
    path.join(import.meta.dirname, '../prepare-runtime-config.mjs'), '--root', root, '--output', output,
  ]);
  const config = JSON.parse(readFileSync(output, 'utf8'));
  assert.equal(config.exitCodeForErrors, true);
  const source = 'apps/Mylibs/1.13.1-1/docker-compose.yml';
  assert.deepEqual(config.includePaths, [source]);
  assert.ok(config.excludeCommitPaths.includes(source));
  const rule = config.packageRules.find((item) => item.matchFileNames?.includes(source));
  assert.equal(rule.groupSlug, 'Mylibs-tag');
  assert.match(rule.groupName, /^Mylibs tag to v/);
  assert.equal(rule.commitMessageLowerCase, 'never');
});

for (const [application, changes, target] of [
  ['Mylibs', [frontend], '1.13.1-2'],
  ['Mylibs', [backend], '1.13.2-1'],
  ['lower-case', [frontend], '1.13.1-2'],
  ['Mylibs', [frontend, backend], '1.13.2-1'],
]) {
  const services = changes.map((change) => change.depType).join('、');
  test(`${application} 升级 ${services} 时生成 ${target}`, async (t) => {
    const { root, app, sourcePath } = createRepository(t, application);
    const [current] = await discoverCurrentComposeFiles(root);
    assert.equal(current.composePath, `apps/${application}/1.13.1-1/docker-compose.yml`);
    assert.equal(current.primaryService, 'backend');

    // Renovate 先在工作区更新源 Compose，再调用 postUpgradeTasks。
    let renovated = readFileSync(sourcePath, 'utf8');
    for (const { depName, currentValue, newValue } of changes) {
      renovated = renovated.replace(`${depName}:${currentValue}`, `${depName}:${newValue}`);
    }
    writeFileSync(sourcePath, renovated);
    const upgrades = changes.map((change) => ({ ...change, packageFile: current.composePath }));
    const plan = await runPostUpgrade({ rootDirectory: root, upgrades });

    assert.equal(plan.targetDirectory, `apps/${application}/${target}`);
    const generated = readFileSync(path.join(app, target, 'docker-compose.yml'), 'utf8');
    assert.deepEqual(parseCompose(generated), parseCompose(renovated));
    assert.equal(readFileSync(path.join(app, target, 'data.yml'), 'utf8'), 'additionalProperties: {}\n');
    assert.equal(readFileSync(sourcePath, 'utf8'), renovated);
    const title = `chore(deps): update ${application} tag to v${target}`;
    const result = validateRenovatePrTitle({
      pullRequest: { title },
      changedFiles: plan.plannedFiles.map((filename) => ({ filename, status: 'added' })),
    });
    assert.equal(result.composePath, `${plan.targetDirectory}/docker-compose.yml`);
  });
}

test('拒绝非法应用名和跨目录路径', async (t) => {
  const { root } = createRepository(t, 'bad_name');
  await assert.rejects(discoverCurrentComposeFiles(root), /应用名称/);
  for (const application of ['bad_name', '-Mylibs', 'a.b', '..', '../Mylibs', '..\\Mylibs']) {
    const packageFile = `apps/${application}/1.13.1-1/docker-compose.yml`;
    await assert.rejects(runPostUpgrade({
      rootDirectory: root,
      upgrades: [{ ...frontend, packageFile }],
    }), /不是受支持的|路径不安全/);
    assert.throws(() => validateCurrentManifest({ schemaVersion: 1, application }), /application 无效/);
    assert.throws(() => findRenovateComposePath([{ filename: packageFile, status: 'added' }]));
  }
  const packageFile = 'apps/Mylibs/../docker-compose.yml';
  await assert.rejects(runPostUpgrade({
    rootDirectory: root,
    upgrades: [{ ...frontend, packageFile }],
  }), /路径不安全/);
  assert.throws(() => findRenovateComposePath([{ filename: packageFile, status: 'added' }]));
});

test('生成新版本时保留历史目录，PR 拒绝修改、删除或重命名旧文件', async (t) => {
  const { root, app, sourcePath } = createRepository(t);
  const history = path.join(app, '1.12.0-1');
  mkdirSync(history);
  const original = 'services:\n  backend:\n    image: yin2hao/mylibs-backend:1.12.0\n';
  writeFileSync(path.join(history, 'docker-compose.yml'), original);
  writeFileSync(sourcePath, readFileSync(sourcePath, 'utf8').replace('1.13.0', '1.13.1'));
  const plan = await runPostUpgrade({
    rootDirectory: root,
    upgrades: [{ ...frontend, packageFile: 'apps/Mylibs/1.13.1-1/docker-compose.yml' }],
  });
  assert.deepEqual(readdirSync(app).sort(), ['1.12.0-1', '1.13.1-1', '1.13.1-2']);
  assert.equal(readFileSync(path.join(history, 'docker-compose.yml'), 'utf8'), original);
  for (const status of ['modified', 'removed', 'renamed']) {
    assert.throws(() => findRenovateComposePath([
      ...plan.plannedFiles.map((filename) => ({ filename, status: 'added' })),
      { filename: 'apps/Mylibs/1.12.0-1/docker-compose.yml', status },
    ]), /目标版本目录之外/);
  }
});
