<script setup lang="ts">
// Documentation backdrop that makes glass perceptible: ambient mineral light, a few solid forms and a line grid
// for the frost to diffuse. Decorative only (aria-hidden layers). `backdrop` switches the scene.
withDefaults(
  defineProps<{
    backdrop?: 'ambient' | 'forms' | 'grid' | 'photo' | 'flat'
    minHeight?: string
    padding?: string
  }>(),
  { backdrop: 'ambient', minHeight: '360px', padding: '40px' },
)
</script>

<template>
  <div class="glass-stage" :data-backdrop="backdrop" :style="{ minHeight, padding }">
    <div class="glass-stage__scene" aria-hidden="true">
      <span class="orb orb--sage" />
      <span class="orb orb--sand" />
      <span class="orb orb--azure" />
      <span class="form form--disc" />
      <span class="form form--bar" />
      <span class="form form--ring" />
    </div>
    <div class="glass-stage__content"><slot /></div>
  </div>
</template>

<style scoped>
.glass-stage {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: var(--r-xl);
  background: var(--ground);
  box-shadow: inset 0 0 0 1px var(--rule-soft);
  isolation: isolate;
}

.glass-stage__scene {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

.glass-stage__content {
  position: relative;
  width: 100%;
  display: grid;
  place-items: center;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(42px);
  opacity: 0.85;
}

.orb--sage {
  width: 46%;
  aspect-ratio: 1;
  top: -14%;
  left: -6%;
  background: radial-gradient(circle, #9fb7a8 0%, #788e8300 70%);
}

.orb--sand {
  width: 52%;
  aspect-ratio: 1;
  bottom: -26%;
  right: -8%;
  background: radial-gradient(circle, #e2bf98 0%, #d7b99b00 70%);
}

.orb--azure {
  width: 34%;
  aspect-ratio: 1;
  top: 20%;
  right: 18%;
  background: radial-gradient(circle, #a9c3d8 0%, #a3c1dc00 70%);
  opacity: 0.6;
}

.form {
  position: absolute;
}

.form--disc {
  width: 120px;
  height: 120px;
  top: 14%;
  left: 18%;
  border-radius: 50%;
  background: linear-gradient(150deg, #4f6858, #29342e);
}

.form--bar {
  width: 42%;
  height: 18px;
  bottom: 22%;
  left: 8%;
  border-radius: 999px;
  background: linear-gradient(90deg, #a97c52, #d7b99b);
  rotate: -8deg;
}

.form--ring {
  width: 150px;
  height: 150px;
  top: 8%;
  right: 8%;
  border-radius: 50%;
  border: 14px solid #5780a4;
  opacity: 0.75;
}

.unas-dark .orb--sage,
[data-theme='dark'] .orb--sage {
  background: radial-gradient(circle, #6d8a79 0%, #4f685800 70%);
}

.unas-dark .orb--sand,
[data-theme='dark'] .orb--sand {
  background: radial-gradient(circle, #b07c48 0%, #8a5a2b00 70%);
}

.unas-dark .orb--azure,
[data-theme='dark'] .orb--azure {
  background: radial-gradient(circle, #4f7293 0%, #2f4d6600 70%);
}

.unas-dark .form--disc,
[data-theme='dark'] .form--disc {
  background: linear-gradient(150deg, #a9c2b5, #627669);
}

/* Variants */
[data-backdrop='forms'] .orb {
  opacity: 0.35;
}

[data-backdrop='grid'] .glass-stage__scene {
  background-image:
    linear-gradient(var(--rule) 1px, transparent 1px),
    linear-gradient(90deg, var(--rule) 1px, transparent 1px);
  background-size: 28px 28px;
}

[data-backdrop='grid'] .form--bar,
[data-backdrop='grid'] .form--ring {
  display: none;
}

[data-backdrop='photo'] .glass-stage__scene {
  background:
    radial-gradient(ellipse at 20% 30%, #e9d3b4 0, transparent 45%),
    radial-gradient(ellipse at 70% 70%, #4f6858 0, transparent 50%),
    repeating-linear-gradient(
      115deg,
      #29342e 0 6px,
      #788e83 6px 14px,
      #d7b99b 14px 22px,
      #f4e9dd 22px 30px
    );
}

[data-backdrop='photo'] .orb,
[data-backdrop='photo'] .form {
  display: none;
}

[data-backdrop='flat'] .orb,
[data-backdrop='flat'] .form {
  display: none;
}
</style>
