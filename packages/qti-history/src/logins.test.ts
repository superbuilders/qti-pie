/**
 * The tasks of the QTI service that hold Timeback's logins' sessions at once. The divisor
 * ({@link tasksAtOnce}) is held to ECS's own statement of `maximumPercent`, the upper limit on a
 * service's running tasks during a deployment as a percent of its desired count, rounded down,
 * searched over every desired count and percent of a space wider than any deployment this
 * service makes. Each login's connections are its pool a task times this divisor by construction
 * (`timebackConnections` of `#qti-history/logins.schema.ts`, which its login role states).
 *
 * @module
 * @see {@link https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_DeploymentConfiguration.html | ECS DeploymentConfiguration, maximumPercent: "rounded down to the nearest integer"}
 */
import { assert, describe, it } from "@effect/vitest";
import {
  qtiServiceDeployment,
  tasksAtOnce,
  timebackTasksAtOnce,
} from "#qti-history/logins.schema.ts";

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
