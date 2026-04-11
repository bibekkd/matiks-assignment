/**
 * Confetti particle burst using @shopify/react-native-skia v2.
 *
 * Skia v2 accepts Reanimated SharedValue objects directly as AnimatedProp<T>
 * (i.e. a value with `.value` — same shape as SharedValue).
 * Per-particle physics are driven by a single shared `tick` value so all
 * transforms run on the UI thread with zero JS-side setState.
 */
import React, { useEffect, useMemo } from 'react';
import { Dimensions } from 'react-native';
import { Canvas, Group, Rect } from '@shopify/react-native-skia';
import Animated, {
  useSharedValue,
  useDerivedValue,
  withTiming,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const PARTICLE_COUNT = 60;
const BURST_DURATION_MS = 2400; // 120 physics frames @ ~20ms each
const FADE_START_FRAME = 80;
const FADE_END_FRAME = 120;
const COLORS = ['#FFD700', '#FF4444', '#44AAFF', '#FF44AA', '#44FF88', '#FF8C00', '#CC44FF'];

interface ParticleData {
  startX: number;
  startY: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  w: number;
  h: number;
}

function makeParticles(): ParticleData[] {
  return Array.from({ length: PARTICLE_COUNT }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 8;
    return {
      startX: SCREEN_W / 2 + (Math.random() - 0.5) * 80,
      startY: SCREEN_H * 0.35,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 6,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.25,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      w: 6 + Math.random() * 8,
      h: 3 + Math.random() * 5,
    };
  });
}

// Single particle driven by shared tick; uses Skia v2 AnimatedProp API.
function Particle({ data, tick }: { data: ParticleData; tick: SharedValue<number> }) {
  const { startX, startY, vx, vy, rotation, rotationSpeed, w, h, color } = data;
  const hw = w / 2;
  const hh = h / 2;
  const gravity = 0.28;

  // Compute transform array as a Reanimated derived value —
  // Skia v2 accepts SharedValue<Transforms3d> directly via AnimatedProp.
  const transform = useDerivedValue(() => {
    const t = tick.value;
    const x = startX + vx * t;
    const y = startY + vy * t + 0.5 * gravity * t * t;
    const rot = rotation + rotationSpeed * t;
    return [
      { translateX: x },
      { translateY: y },
      { rotateZ: rot },
    ];
  });

  const opacity = useDerivedValue(() => {
    const t = tick.value;
    if (t < FADE_START_FRAME) return 1;
    return Math.max(0, 1 - (t - FADE_START_FRAME) / (FADE_END_FRAME - FADE_START_FRAME));
  });

  return (
    <Group transform={transform} origin={{ x: hw, y: hh }}>
      <Rect x={-hw} y={-hh} width={w} height={h} color={color} opacity={opacity} />
    </Group>
  );
}

export default function ConfettiCanvas() {
  const tick = useSharedValue(0);
  const canvasOpacity = useSharedValue(1);
  const particles = useMemo(makeParticles, []);

  useEffect(() => {
    tick.value = withTiming(FADE_END_FRAME, {
      duration: BURST_DURATION_MS,
      easing: Easing.linear,
    });
  }, []);

  const canvasStyle = useMemo(
    () => ({
      position: 'absolute' as const,
      top: 0,
      left: 0,
      width: SCREEN_W,
      height: SCREEN_H,
      pointerEvents: 'none' as const,
    }),
    []
  );

  return (
    <Animated.View style={canvasStyle}>
      <Canvas style={{ width: SCREEN_W, height: SCREEN_H }}>
        {particles.map((data, i) => (
          <Particle key={i} data={data} tick={tick} />
        ))}
      </Canvas>
    </Animated.View>
  );
}
