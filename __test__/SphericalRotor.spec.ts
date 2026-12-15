import { RAFTicker } from "@masatomakino/raf-ticker";
import {
  SphericalController,
  type SphericalParamType,
} from "@masatomakino/threejs-spherical-controls";
import { Easing } from "@tweenjs/tween.js";
import { Mesh, PerspectiveCamera } from "three";
import { beforeEach, describe, expect, test } from "vitest";
import { SphericalRotor } from "../src/index.js";

describe("SphericalRotor", () => {
  beforeEach(() => {
    RAFTicker.stop();
    RAFTicker.emitTickEvent(0);
  });

  const generateTestRotor = () => {
    const controller = new SphericalController(
      new PerspectiveCamera(),
      new Mesh(),
    );
    const rotor = new SphericalRotor(controller);
    return { rotor, controller };
  };
  const testPosition = (
    controller: SphericalController,
    time: number,
    type: SphericalParamType,
    position: number,
    message?: string,
  ) => {
    RAFTicker.emitTickEvent(time);
    const cameraPos = controller.cloneSphericalPosition();
    expect(cameraPos[type], message).toBeCloseTo(position);
  };

  test("rotate() leaves the camera in place when the config sets no rotation", () => {
    const { controller, rotor } = generateTestRotor();
    rotor.config = {};

    const defaultPosition = controller.cloneSphericalPosition();
    rotor.rotate();

    RAFTicker.emitTickEvent(1000);
    const movedPosition = controller.cloneSphericalPosition();
    expect(movedPosition).toEqual(defaultPosition);
  });

  test("loopR moves the radius between min and max, and stop() returns it to defaultR", () => {
    const { controller, rotor } = generateTestRotor();
    controller.tweens.loopEasing = Easing.Linear.None;
    const config = {
      loopR: { max: 2, min: 1, duration: 1000 },
      defaultR: 0.5,
    };
    rotor.config = config;
    rotor.rotate({ startTime: 0 });

    testPosition(controller, 1000, "radius", config.loopR.max, "radius to max");
    testPosition(controller, 1500, "radius", 1.5, "radius to max to min");
    testPosition(controller, 2000, "radius", config.loopR.min, "radius to min");

    rotor.stop();
    testPosition(
      controller,
      100_000,
      "radius",
      config.defaultR,
      "stop, radius to defaultR",
    );
  });

  test("stop() keeps the current radius when the config has no defaultR", () => {
    const { controller, rotor } = generateTestRotor();
    controller.tweens.loopEasing = Easing.Linear.None;
    rotor.config = { loopR: { max: 2, min: 1, duration: 1000 } };
    rotor.rotate({ startTime: 0 });

    testPosition(controller, 1000, "radius", 2);
    testPosition(controller, 2000, "radius", 1);

    rotor.stop();
    testPosition(controller, 10000, "radius", 1);
  });

  test("speed rotates theta in proportion to the elapsed time", () => {
    const { controller, rotor } = generateTestRotor();
    rotor.config = { speed: 0.01 };
    rotor.rotate({ startTime: 0 });

    RAFTicker.emitTickEvent(1000);
    const thetaAfterOneSecond = controller.cloneSphericalPosition().theta;
    expect(thetaAfterOneSecond).toBeGreaterThan(0);

    RAFTicker.emitTickEvent(2000);
    expect(controller.cloneSphericalPosition().theta).toBeCloseTo(
      thetaAfterOneSecond * 2,
    );
  });
});
