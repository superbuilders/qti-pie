/**
 * The QTI service's sessions of each Timeback login against what ECS runs at once. The divisor
 * ({@link tasksAtOnce}) is held to ECS's own statement of `maximumPercent`, the upper limit on a
 * service's running tasks during a deployment as a percent of its desired count, rounded down,
 * searched over every desired count and percent of a space wider than any deployment this
 * service makes; and each login the installation commits (grizzle's served login files, which
 * generate writes from the installation) is held to its pool a task times the tasks that run at
 * once, so the service's division of a login's connections by the same divisor gives back exactly
 * its pool, and no task's sessions pass the login's CONNECTION LIMIT at the bake's peak.
 *
 * @module
 * @see {@link https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_DeploymentConfiguration.html | ECS DeploymentConfiguration, maximumPercent: "rounded down to the nearest integer"}
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Schema } from "effect";
import {
  qtiServiceDeployment,
  tasksAtOnce,
  timebackConnections,
  timebackPoolPerTask,
  timebackTasksAtOnce,
} from "#timeback/installations.ts";

/**
 * The largest count of tasks whose percent of `desiredCount` is at most `maximumPercent`, found by
 * search: ECS's upper limit, rounded down.
 *
 * @param desiredCount - The service's desired count.
 * @param maximumPercent - Its deployment's maximum percent.
 * @returns The most tasks that run at once.
 */
const searchedLimit = (desiredCount: number, maximumPercent: number): number => {
  let tasks = 0;
  while ((tasks + 1) * 100 <= desiredCount * maximumPercent) {
    tasks += 1;
  }

  return tasks;
};

/**
 * What a served login file states of its sessions.
 */
const ServedSessions = Schema.Struct({
  connections: Schema.Struct({ count: Schema.Number, kind: Schema.Literals(["sessions"]) }),
});

/**
 * The sessions a committed login admits, as grizzle's served login file records them.
 *
 * @param login - The login's name.
 * @returns Its connection count.
 */
const committedConnections = (login: string): number => {
  const { connections } = Schema.decodeUnknownSync(ServedSessions)(
    JSON.parse(
      readFileSync(
        path.resolve(import.meta.dirname, "..", "migrations", "qti", "served", `${login}.json`),
        "utf8",
      ),
    ),
  );

  return connections.count;
};

describe("tasksAtOnce", () => {
  it("is ECS's upper limit on running tasks, rounded down, over every count and percent", () => {
    for (let desiredCount = 0; desiredCount <= 40; desiredCount += 1) {
      for (let maximumPercent = 100; maximumPercent <= 400; maximumPercent += 1) {
        assert.strictEqual(
          tasksAtOnce({ desiredCount, maximumPercent }),
          searchedLimit(desiredCount, maximumPercent),
          `desiredCount ${desiredCount}, maximumPercent ${maximumPercent}`,
        );
      }
    }
  });

  it("is 12 for the QTI service's blue/green deployment of 6 tasks at 200 percent", () => {
    assert.strictEqual(timebackTasksAtOnce, tasksAtOnce(qtiServiceDeployment));
    assert.strictEqual(timebackTasksAtOnce, 12);
  });
});

/**
 * Whether a key names a login with a pool a task.
 *
 * @param key - The key.
 * @returns Whether it does.
 */
const isPooled = (key: string): key is keyof typeof timebackPoolPerTask =>
  key in timebackPoolPerTask;

describe("timebackConnections", () => {
  for (const role of Object.keys(timebackPoolPerTask).filter(isPooled)) {
    const login = `timeback_${role}_app`;
    it(`commits ${login}'s pool a task times the tasks at once, which the division gives back`, () => {
      const committed = committedConnections(login);
      assert.strictEqual(committed, timebackConnections[role]);
      assert.strictEqual(committed, timebackPoolPerTask[role] * timebackTasksAtOnce);
      assert.strictEqual(Math.floor(committed / timebackTasksAtOnce), timebackPoolPerTask[role]);
    });
  }

  it("commits the loader's writers, no task's", () => {
    assert.strictEqual(committedConnections("timeback_loader_app"), timebackConnections.loader);
  });
});
