<script>
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import resultStyle, { RESULTS } from '@/lib/results'

// Bet result picker styled as a slot-machine reel. Picking a new result
// spins the reel through every result a couple of times before it lands.
const ROW_PX = 40 // matches h-10 on each reel row
const LAPS = 2
const SPIN_MS = 900

export default {
  components: { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger },
  props: {
    modelValue: { type: String, default: 'pending' },
  },
  emits: ['update:modelValue'],
  data() {
    return {
      results: RESULTS,
      strip: [this.modelValue],
      offset: 0,
      spinning: false,
      spinMs: SPIN_MS,
    }
  },
  watch: {
    modelValue(next, prev) {
      this.spin(prev, next)
    },
  },
  methods: {
    textColor(result) {
      return resultStyle(result).text
    },
    lightColor(result) {
      return resultStyle(result).light
    },
    async spin(from, to) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduceMotion || from === to) {
        this.spinning = false
        this.strip = [to]
        this.offset = 0
        return
      }
      // Reels roll downward: the strip is built bottom-up from the old result,
      // through LAPS of every result, to the new one at the top, then
      // translated from the bottom row back to the top row.
      const start = RESULTS.indexOf(from)
      const passing = []
      for (let i = 1; i <= LAPS * RESULTS.length; i += 1) {
        passing.push(RESULTS[(start + i + RESULTS.length) % RESULTS.length])
      }
      this.spinning = false
      this.strip = [to, ...passing.reverse(), from]
      this.offset = (this.strip.length - 1) * ROW_PX
      await this.$nextTick()
      // force layout so the reset position paints before the transition starts
      void this.$refs.strip.offsetHeight
      this.spinning = true
      this.offset = 0
    },
    onSpinEnd(event) {
      if (event.target !== this.$refs.strip) return
      this.spinning = false
      this.strip = [this.modelValue]
    },
  },
}
</script>

<template>
  <DropdownMenu>
    <!-- styled on the trigger itself: with as-child, the trigger's own class
         replaces the button's classes on re-render -->
    <DropdownMenuTrigger
      class="group inline-flex items-center gap-2 rounded-xl px-2 py-1.5 transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-95"
    >
      <span class="sr-only">Result: {{ modelValue }}. Change result</span>
      <span
        aria-hidden="true"
        class="h-2 w-2 rounded-full transition-colors duration-300"
        :class="lightColor(modelValue)"
      />
      <span
        aria-hidden="true"
        class="reel-window relative h-10 w-32 overflow-hidden rounded-md bg-gradient-to-b from-zinc-300 via-white to-zinc-300 ring-1 ring-zinc-300"
      >
        <span
          ref="strip"
          class="block"
          :class="{ 'reel-spinning': spinning }"
          :style="{
            transform: `translateY(-${offset}px)`,
            transition: spinning
              ? `transform ${spinMs}ms cubic-bezier(0.2, 0.8, 0.3, 1.12)`
              : 'none',
            animationDuration: `${spinMs}ms`,
          }"
          @transitionend="onSpinEnd"
        >
          <!-- pl offsets the trailing letter-spacing; pt offsets Anek Devanagari's
               tall ascent so the capitals sit centered in the window -->
          <span
            v-for="(result, index) in strip"
            :key="index"
            class="flex h-10 items-center justify-center pl-[0.2em] pt-[0.3em] font-anek-devanagari text-lg font-bold uppercase tracking-[0.2em]"
            :class="textColor(result)"
            >{{ result }}</span
          >
        </span>
        <!-- payline markers -->
        <span
          class="absolute left-0 top-1/2 -translate-y-1/2 border-y-[5px] border-l-[6px] border-y-transparent border-l-primary"
        />
        <span
          class="absolute right-0 top-1/2 -translate-y-1/2 border-y-[5px] border-r-[6px] border-y-transparent border-r-primary"
        />
      </span>
      <span
        aria-hidden="true"
        class="h-2 w-2 rounded-full transition-colors duration-300"
        :class="lightColor(modelValue)"
      />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="center">
      <DropdownMenuItem
        v-for="result in results"
        :key="result"
        class="gap-2 font-semibold uppercase tracking-wider"
        :class="textColor(result)"
        @click="$emit('update:modelValue', result)"
      >
        <span class="h-2 w-2 rounded-full" :class="lightColor(result)" />
        {{ result }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>

<style scoped>
/* curved-glass shading over the top and bottom of the reel window */
.reel-window::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  box-shadow:
    inset 0 8px 8px -6px rgba(0, 0, 0, 0.55),
    inset 0 -8px 8px -6px rgba(0, 0, 0, 0.55);
}

/* motion blur that is strongest at full speed and gone by the landing */
.reel-spinning {
  animation-name: reel-blur;
  animation-timing-function: ease-out;
}
@keyframes reel-blur {
  0% {
    filter: blur(0);
  }
  15% {
    filter: blur(1.5px);
  }
  60% {
    filter: blur(0.6px);
  }
  100% {
    filter: blur(0);
  }
}
</style>
