export function makeGetHealth({ probes }) {
  return async function getHealth() {
    const entries = await Promise.all(
      Object.entries(probes).map(async ([name, probe]) => {
        const startedAt = Date.now();
        try {
          await probe();
          return [name, { status: 'up', latencyMs: Date.now() - startedAt }];
        } catch (err) {
          return [name, { status: 'down', latencyMs: Date.now() - startedAt, reason: err.message }];
        }
      }),
    );

    const dependencies = Object.fromEntries(entries);
    const healthy = Object.values(dependencies).every((d) => d.status === 'up');
    return { status: healthy ? 'healthy' : 'degraded', dependencies };
  };
}
