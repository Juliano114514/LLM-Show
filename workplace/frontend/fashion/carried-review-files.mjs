// Historical sessions retain their original signed URLs after moving the versions.
export function carriedReviewFiles({active, retainedControls, archivedR23 = () => false}) {
  const carried = '(?:gpt|deepseek|claude|grok|qwen|gemini|glm)';
  const gallery = '(?:/workplace)?/LLM-show-fashion/results';
  const retainedFiles = new RegExp(`^(${gallery})/R(1[0-4])/(sample\\.json|scoring/(?:native-draw\\.json|native-(?:calibration|accessories)\\.png|native-preflight\\.json)|${carried}/[^?]+)(\\?.*)?$`);
  const controlFiles = new RegExp(`^(${gallery})/R15/(sample\\.json|scoring/(?:native-draw\\.json|native-(?:calibration|accessories)\\.png|native-preflight\\.json)|${carried}/browser/[^?]+)(\\?.*)?$`);
  const priorPortrait = /^\/review-rounds\/round-83\/(assets\/ai\/[a-z]+\/v-[a-f0-9]{16}\/character\.svg)(\?.*)?$/;
  function rewrite(req, res, next) {
    if (!active()) return next();
    if (archivedR23()) {
      const previous = req.url.match(priorPortrait);
      if (previous) {
        const [, relative, search = ''] = previous;
        req.url = `/workplace/LLM-show-fashion/obsoleted/r29-closeout/runtime/rounds/round-83/${relative}${search}`;
        return next();
      }
    }
    if (retainedControls()) {
      const lockedRuntime = req.url.match(/^\/review-rounds\/(round-75)\/(.+)$/);
      if (lockedRuntime) {
        req.url = `/review-rounds/controls/${lockedRuntime[1]}/${lockedRuntime[2]}`;
        return next();
      }
      const match = req.url.match(controlFiles);
      if (match) {
        const [, base, suffix, search = ''] = match;
        const relative = suffix === 'sample.json' || suffix.startsWith('scoring/')
          ? `scoring/carried-${suffix.split('/').at(-1)}` : suffix;
        req.url = `${base}/R20/${relative}${search}`;
        return next();
      }
    }
    const runtime = req.url.match(/^\/review-rounds\/(round-7[0-4])\/(.+)$/);
    if (runtime) {
      req.url = `/review-rounds/carried/${runtime[1]}/${runtime[2]}`;
      return next();
    }
    const result = req.url.match(retainedFiles);
    if (result) {
      const [, base, source, suffix, search = ''] = result;
      const version = Number(source) + 5;
      const relative = suffix === 'sample.json' || suffix.startsWith('scoring/')
        ? `scoring/carried-${suffix.split('/').at(-1)}` : suffix;
      req.url = `${base}/R${version}/${relative}${search}`;
    }
    next();
  }
  const register = server => { server.middlewares.use(rewrite); };
  return {name:'fashion-carried-review-files', configureServer:register, configurePreviewServer:register};
}
