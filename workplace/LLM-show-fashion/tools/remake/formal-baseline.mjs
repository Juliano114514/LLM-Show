import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export async function readInitialBaseline(root, policy, round) {
  const source = policy.initialUserBaseline;
  if (!source || round !== policy.minReviewRound) return null;
  const bytes = await fs.readFile(path.join(root, source.path));
  const baseline = JSON.parse(bytes);
  if (crypto.createHash('sha256').update(bytes).digest('hex') !== source.sha256
    || source.round !== round - 1 || baseline.round !== source.round || baseline.nextRound !== round
    || baseline.roleIds.join(',') !== policy.roleIds.join(',')
    || policy.roleIds.some(id => !baseline.characters[id]?.partFiles?.length)) {
    throw new Error('The initial author baseline differs from the user-authorized artwork and roster');
  }
  return baseline;
}
