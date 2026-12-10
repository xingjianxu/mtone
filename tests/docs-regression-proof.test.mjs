import { describe, expect, it, vi } from "vitest";
import { findRegressionProof } from "../scripts/verify-docs-regression.mjs";

const repository = "octocat/mtone";
const repositoryId = 101;
const targetSha = "a".repeat(40);
const testedSha = "b".repeat(40);
const targetTree = "c".repeat(40);
const otherTree = "d".repeat(40);
const baseSha = "e".repeat(40);
const otherBase = "f".repeat(40);
const branch = (base, head) => `release-candidate/${base}/${head}`;
const path = `/repos/${repository}/actions/workflows/docs.yml/runs`;
const fullJob = {
  name: "Targeted validation",
  status: "completed",
  conclusion: "success",
  steps: [
    {
      name: "Assert exact candidate checkout",
      status: "completed",
      conclusion: "success",
    },
    {
      name: "Run targeted checks",
      status: "completed",
      conclusion: "success",
    },
    {
      name: "Assert tracked files unchanged",
      status: "completed",
      conclusion: "success",
    },
  ],
};
const run = {
  id: 201,
  run_attempt: 2,
  event: "push",
  status: "completed",
  conclusion: "success",
  path: ".github/workflows/docs.yml",
  head_branch: branch(baseSha, targetSha),
  head_sha: targetSha,
  repository: { id: repositoryId, full_name: repository },
  head_repository: { id: repositoryId, full_name: repository },
};
const jobPath = `/repos/${repository}/actions/runs/${run.id}/attempts/2/jobs`;

function setup({
  direct = [],
  recent = [],
  jobs = [fullJob],
  tree = targetTree,
  expectedBaseSha = baseSha,
  omitRunsWithStatusFilter = false,
} = {}) {
  const request = vi.fn(async (resource, query) => {
    if (resource === path) {
      if (omitRunsWithStatusFilter && query.status === "success")
        return { workflow_runs: [] };
      return { workflow_runs: query.head_sha ? direct : recent };
    }
    if (resource === jobPath)
      return {
        jobs: jobs.map((job) => ({
          run_id: run.id,
          head_sha: direct[0]?.head_sha ?? recent[0]?.head_sha ?? targetSha,
          ...job,
        })),
      };
    if (resource === `/repos/${repository}/git/commits/${testedSha}`) {
      return { sha: testedSha, tree: { sha: tree } };
    }
    throw new Error(`Unexpected API request ${resource}`);
  });
  return {
    request,
    lookup: () =>
      findRegressionProof({
        request,
        repository,
        repositoryId,
        targetSha,
        targetTree,
        expectedBaseSha,
      }),
  };
}

describe("Pages pre-merge regression proof", () => {
  it("fails closed when the workflow was just introduced and there is no prior candidate run", async () => {
    const { lookup } = setup();
    await expect(lookup()).rejects.toThrow(/release-candidate/);
  });

  it("uses a successful exact-SHA candidate run before scanning different commits", async () => {
    const { lookup, request } = setup({ direct: [run] });
    await expect(lookup()).resolves.toMatchObject({
      runId: run.id,
      testedSha: targetSha,
      runAttempt: 2,
    });
    expect(request.mock.calls).toEqual([
      [path, expect.objectContaining({ head_sha: targetSha })],
      [jobPath, expect.anything()],
    ]);
  });

  it.each([targetSha, testedSha])(
    "finds verified run %s even when the Actions success filter omits it",
    async (headSha) => {
      const candidate = {
        ...run,
        head_sha: headSha,
        head_branch: branch(baseSha, headSha),
      };
      const results = [
        { ...candidate, id: 202, status: "in_progress", conclusion: null },
        { ...candidate, id: 203, conclusion: "failure" },
        candidate,
      ];
      const exact = headSha === targetSha;
      const { lookup, request } = setup({
        direct: exact ? results : [],
        recent: exact ? [] : results,
        omitRunsWithStatusFilter: true,
      });
      await expect(lookup()).resolves.toEqual({
        runId: run.id,
        runAttempt: run.run_attempt,
        testedSha: headSha,
      });
      expect(
        request.mock.calls.filter(([resource]) => resource.includes("/jobs")),
      ).toEqual([[jobPath, { per_page: 100 }]]);
    },
  );

  it.each([`@${run.head_branch}`, `@refs/heads/${run.head_branch}`])(
    "accepts the GitHub API path suffix %s only for the candidate ref",
    async (suffix) => {
      const { lookup } = setup({
        direct: [{ ...run, path: run.path + suffix }],
      });
      await expect(lookup()).resolves.toMatchObject({ runId: run.id });
    },
  );

  it("accepts a different merge commit only when the complete candidate tree is identical", async () => {
    const candidate = {
      ...run,
      head_sha: testedSha,
      head_branch: branch(baseSha, testedSha),
      event: "workflow_dispatch",
    };
    await expect(
      setup({ recent: [candidate] }).lookup(),
    ).resolves.toMatchObject({ testedSha, runId: run.id });
    await expect(
      setup({ recent: [candidate], tree: otherTree }).lookup(),
    ).rejects.toThrow(/release-candidate/);
  });

  it("never accepts a reported metadata tree without confirming the immutable Git tree", async () => {
    const candidate = {
      ...run,
      head_sha: testedSha,
      head_branch: branch(baseSha, testedSha),
      head_commit: { tree_id: targetTree },
    };
    await expect(
      setup({ recent: [candidate], tree: otherTree }).lookup(),
    ).rejects.toThrow(/release-candidate/);
  });

  it.each([
    { path: ".github/workflows/similarly-named.yml" },
    { path: ".github/workflows/docs.yml@master" },
    { event: "pull_request" },
    { event: "workflow_run" },
    { head_branch: "master" },
    { head_branch: branch(otherBase, targetSha) },
    { head_branch: branch(baseSha, testedSha) },
    { head_branch: `release-candidate/${targetSha}` },
    { head_branch: `${branch(baseSha, targetSha)}/extra` },
    { head_repository: { id: 601, full_name: repository } },
    { repository: { id: repositoryId, full_name: "someone/else" } },
    { status: "in_progress" },
    { conclusion: "cancelled" },
    { run_attempt: 0 },
  ])(
    "rejects non-candidate or unsuccessful run fields %j",
    async (overrides) => {
      const { lookup } = setup({ direct: [{ ...run, ...overrides }] });
      await expect(lookup()).rejects.toThrow(/release-candidate/);
    },
  );

  it.each([
    { jobs: [{ ...fullJob, conclusion: "skipped" }] },
    { jobs: [{ ...fullJob, status: "in_progress" }] },
    { jobs: [{ ...fullJob, name: "Fake successful job" }] },
    { jobs: [{ ...fullJob, name: "Full regression" }] },
    { jobs: [{ ...fullJob, run_id: 999 }] },
    { jobs: [{ ...fullJob, head_sha: testedSha }] },
    { jobs: [{ ...fullJob, steps: fullJob.steps.slice(0, 1) }] },
    {
      jobs: [
        {
          ...fullJob,
          steps: [
            { ...fullJob.steps[0], conclusion: "skipped" },
            ...fullJob.steps.slice(1),
          ],
        },
      ],
    },
    { jobs: [] },
  ])(
    "requires a completed successful regression job and successful proof steps",
    async ({ jobs }) => {
      await expect(setup({ direct: [run], jobs }).lookup()).rejects.toThrow(
        /release-candidate/,
      );
    },
  );

  it.each(["skipped", "missing"])(
    "rejects successful candidate jobs with a %s targeted check",
    async (mode) => {
      const steps = fullJob.steps.flatMap((step) => {
        if (step.name !== "Run targeted checks") return [step];
        return mode === "missing" ? [] : [{ ...step, conclusion: mode }];
      });
      await expect(
        setup({ direct: [run], jobs: [{ ...fullJob, steps }] }).lookup(),
      ).rejects.toThrow(/release-candidate/);
    },
  );

  it.each(["", "master", "0".repeat(40)])(
    "rejects invalid expected baseline %s without querying GitHub",
    async (expectedBaseSha) => {
      const { lookup, request } = setup({ direct: [run], expectedBaseSha });
      await expect(lookup()).rejects.toThrow(/baseline/);
      expect(request).not.toHaveBeenCalled();
    },
  );

  it("does not reuse an equal complete tree tested against a different baseline", async () => {
    const candidate = {
      ...run,
      head_sha: testedSha,
      head_branch: branch(otherBase, testedSha),
    };
    const { lookup, request } = setup({ recent: [candidate] });
    await expect(lookup()).rejects.toThrow(/release-candidate/);
    expect(request).not.toHaveBeenCalledWith(jobPath, expect.anything());
  });

  it("does not make deployable proof when authoritative workflow API lookup fails", async () => {
    const request = vi
      .fn()
      .mockRejectedValue(new Error("GitHub API inaccessible"));
    await expect(
      findRegressionProof({
        request,
        repository,
        repositoryId,
        targetSha,
        targetTree,
        expectedBaseSha: baseSha,
      }),
    ).rejects.toThrow(/API inaccessible/);
  });
});
