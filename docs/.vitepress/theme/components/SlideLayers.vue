<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";

// A push from A to B, in four steps. Geometry
// follows the default slide: the leaving screen moves 30% left.
const { lang } = useData();
const ko = computed(() => lang.value.startsWith("ko"));
const t = computed(() =>
  ko.value
    ? {
        a: "A",
        b: "B",
        tabs: "탭바",
        steps: [
          ["이동 전", "A가 스택 안에서 평소처럼 스크롤됩니다."],
          [
            "시작",
            "A와 B가 fixed 레이어가 됩니다. 폭은 스택과 같고, 아래로는 뷰포트 끝까지 닿습니다.",
          ],
          [
            "슬라이드 중",
            "B가 들어오고 A는 왼쪽으로 밀려납니다. B 안의 탭바는 B와 함께 움직입니다.",
          ],
          ["끝", "B가 스택 안으로 돌아옵니다. A는 숨겨진 채 남아 있습니다."],
        ],
      }
    : {
        a: "A",
        b: "B",
        tabs: "Tab bar",
        steps: [
          ["Before", "A scrolls in the stack as usual."],
          [
            "Start",
            "A and B become fixed layers, as wide as the stack and down to the end of the viewport.",
          ],
          ["Sliding", "B comes in; A moves left. B's tab bar moves with B."],
          ["End", "B is back in the stack. A stays, hidden."],
        ],
      },
);

// Viewport 160×280; the stack fills it.
const W = 160;
const X = 0;
const rows = [0, 1, 2, 3];
// Where each screen's left edge is in each step (null: not drawn).
const steps = [
  { a: X, b: null, lifted: false },
  { a: X, b: X + W * 0.75, lifted: true },
  { a: X - W * 0.3 * 0.5, b: X + W * 0.5, lifted: true },
  { a: null, b: X, lifted: false },
];
</script>

<template>
  <figure class="slide-steps">
    <div v-for="(s, i) in steps" :key="i" class="step">
      <svg viewBox="0 0 160 280" role="img" aria-hidden="true">
        <defs>
          <clipPath :id="`slide-steps-vp${i}`">
            <rect width="160" height="280" rx="8" />
          </clipPath>
        </defs>
        <g :clip-path="`url(#slide-steps-vp${i})`">
          <rect class="page" width="160" height="280" />

          <!-- Screen A -->
          <g v-if="s.a !== null" :transform="`translate(${s.a} 0)`">
            <rect
              class="screen"
              :class="{ lifted: s.lifted }"
              :width="W"
              height="280"
            />
            <!-- Kept in view when A is pushed past the left edge. -->
            <text class="name" :x="Math.max(10, 10 - s.a)" y="22">
              {{ t.a }}
            </text>
            <rect
              v-for="r in rows"
              :key="`a${r}`"
              class="row"
              x="10"
              :y="34 + r * 46"
              :width="W - 20"
              height="36"
              rx="4"
            />
            <rect v-if="i === 2" class="shade" :width="W" height="280" />
          </g>

          <!-- Screen B -->
          <g v-if="s.b !== null" :transform="`translate(${s.b} 0)`">
            <rect
              class="screen"
              :class="{ lifted: s.lifted }"
              :width="W"
              height="280"
            />
            <text class="name" x="10" y="22">{{ t.b }}</text>
            <rect
              v-for="r in rows.slice(0, 3)"
              :key="`b${r}`"
              class="row accent"
              x="10"
              :y="34 + r * 46"
              :width="W - 20"
              height="36"
              rx="4"
            />
            <rect class="tabs" y="244" :width="W" height="36" />
            <text class="label" x="10" y="266">{{ t.tabs }}</text>
          </g>

          <path
            v-if="i === 1 || i === 2"
            class="arrow"
            :d="`M ${s.b! - 6} 140 h -26 m 8 -7 l -8 7 l 8 7`"
          />
        </g>
        <rect class="frame" x="0.5" y="0.5" width="159" height="279" rx="8" />
      </svg>
      <figcaption>
        <strong>{{ i + 1 }}. {{ t.steps[i][0] }}</strong>
        <span>{{ t.steps[i][1] }}</span>
      </figcaption>
    </div>
  </figure>
</template>

<style scoped>
.slide-steps {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 16px;
  margin: 16px 0;
}
@media (min-width: 960px) {
  .slide-steps {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
svg {
  display: block;
  width: 100%;
  height: auto;
}
figcaption {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
figcaption strong {
  display: block;
  color: var(--vp-c-text-1);
}
.page {
  fill: var(--vp-c-bg);
}
.screen {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-divider);
}
.screen.lifted {
  stroke: var(--vp-c-brand-1);
  stroke-width: 2;
}
.row {
  fill: var(--vp-c-default-soft);
}
.row.accent {
  fill: var(--vp-c-brand-soft);
}
.tabs {
  fill: var(--vp-c-brand-soft);
  stroke: var(--vp-c-brand-1);
}
.shade {
  fill: var(--vp-c-text-1);
  opacity: 0.12;
}
.frame {
  fill: none;
  stroke: var(--vp-c-border);
}
.arrow {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.name {
  fill: var(--vp-c-text-1);
  font: 700 14px var(--vp-font-family-base);
}
.label {
  fill: var(--vp-c-text-2);
  font: 600 11px var(--vp-font-family-base);
}
</style>
