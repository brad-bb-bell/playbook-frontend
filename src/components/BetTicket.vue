<script>
import { ChevronDown, Pencil } from 'lucide-vue-next'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import resultStyle, { RESULTS } from '@/lib/results'

// Read-only view of a saved bet, styled as an admission ticket: the header
// band takes the result's color, the pick is set large, and a footer strip holds
// the Edit button. The result chip is the one thing changeable from here, since
// grading a bet is the common edit.
// With preview (the carousel under the chart), it's a static summary of the same
// ticket: the chip is plain text, and the note, footer and Delete/Close links drop away
// since the whole card is the thing to click.
// The footer slot swaps out the Edit button so the batch ticket review can put its
// own actions on the same card; a caller that fills it handles Delete/Close itself,
// so those links drop away too.
export default {
  components: {
    ChevronDown,
    Pencil,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  },
  props: {
    bet: { type: Object, required: true },
    betTypeLabel: { type: String, required: true },
    multiLeg: { type: Boolean, default: false },
    saving: { type: Boolean, default: false },
    preview: { type: Boolean, default: false },
  },
  emits: ['edit', 'delete', 'close', 'update:result'],
  data() {
    return { results: RESULTS }
  },
  computed: {
    legs() {
      const { team, opponent, line } = this.bet
      const teams = Array.isArray(team) ? team : [team]
      return teams.map((name, index) => {
        const opp = Array.isArray(opponent) ? opponent[index] : opponent
        const ln = Array.isArray(line) ? line[index] : line
        return {
          team: name || '',
          line: ln || (this.bet.betType === 'moneyline' ? 'ML' : ''),
          // '' and XXX are the no-opponent conventions (futures, untracked parlay legs)
          opponent: opp && opp !== 'XXX' ? opp : '',
        }
      })
    },
    // Abbreviations get the full poster size; futures are free text and can be long
    teamSize() {
      const { length } = this.legs[0]?.team || ''
      if (length <= 4) return 'text-7xl'
      if (length <= 12) return 'text-5xl'
      return 'text-3xl'
    },
    outcome() {
      const { result, betAmount, betPayout } = this.bet
      if (result === 'win')
        return { label: 'Won', value: `+$${betPayout}`, class: 'text-green-700' }
      if (result === 'loss')
        return { label: 'Lost', value: `-$${betAmount}`, class: 'text-red-700' }
      if (result === 'push') return { label: 'Net', value: '$0', class: '' }
      return { label: 'To win', value: `$${betPayout}`, class: '' }
    },
  },
  methods: {
    resultStyle,
  },
}
</script>

<template>
  <div class="flex flex-col items-center gap-2 font-anek-devanagari" :class="{ 'h-full': preview }">
    <div class="flex w-full flex-1 flex-col text-zinc-900">
      <!-- Header band -->
      <div
        class="flex flex-col gap-2.5 rounded-t-2xl px-5 pb-4 pt-3.5 text-white transition-colors duration-300"
        :class="resultStyle(bet.result).band"
      >
        <div class="flex justify-between text-sm font-semibold tracking-wider">
          <span class="flex gap-1.5"
            ><span>{{ bet.sport }}</span
            ><span aria-hidden="true">·</span><span>{{ bet.season }}</span></span
          >
          <span v-if="bet.betType !== 'future' && bet.week">WEEK {{ bet.week }}</span>
        </div>
        <div class="flex items-center justify-between gap-3">
          <span class="pt-1 font-bebas text-3xl leading-none">{{ betTypeLabel }}</span>
          <span
            v-if="preview"
            class="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border border-white/50 bg-white/20 px-3.5 pb-1.5 pt-2 text-sm font-bold uppercase tracking-widest"
          >
            <span aria-hidden="true" class="-mt-0.5 h-2 w-2 rounded-full bg-white" />
            {{ bet.result }}
          </span>
          <DropdownMenu v-else>
            <DropdownMenuTrigger
              :disabled="saving"
              class="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border border-white/50 bg-white/20 px-3.5 pb-1.5 pt-2 text-sm font-bold uppercase tracking-widest transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60"
            >
              <span class="sr-only">Result: {{ bet.result }}. Change result</span>
              <span aria-hidden="true" class="-mt-0.5 h-2 w-2 rounded-full bg-white" />
              <span aria-hidden="true">{{ saving ? 'Saving' : bet.result }}</span>
              <ChevronDown aria-hidden="true" class="-mt-0.5 h-3.5 w-3.5" :stroke-width="3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                v-for="result in results"
                :key="result"
                class="gap-2 font-semibold uppercase tracking-wider"
                :class="resultStyle(result).text"
                @click="$emit('update:result', result)"
              >
                <span class="h-2 w-2 rounded-full" :class="resultStyle(result).light" />
                {{ result }}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <!-- Body: the pick, the money, the note -->
      <div
        class="flex flex-1 flex-col gap-4 bg-white px-5 pb-5 pt-4"
        :class="{ 'rounded-b-2xl': preview }"
      >
        <div v-if="multiLeg" class="flex flex-col">
          <div
            v-for="(leg, index) in legs"
            :key="index"
            class="flex items-baseline gap-2.5 border-b border-zinc-100 py-1 last:border-b-0"
          >
            <span class="font-bebas text-[34px] leading-none">{{ leg.team }} {{ leg.line }}</span>
            <span v-if="leg.opponent" class="ml-auto shrink-0 text-base text-zinc-600"
              >vs. {{ leg.opponent }}</span
            >
          </div>
        </div>
        <div v-else class="flex flex-wrap items-baseline gap-x-3">
          <span class="break-words font-bebas leading-[0.9]" :class="teamSize">{{
            legs[0]?.team
          }}</span>
          <span v-if="legs[0]?.line" class="font-bebas text-[44px] leading-[0.9]">{{
            legs[0].line
          }}</span>
          <span v-if="legs[0]?.opponent" class="ml-auto text-lg text-zinc-600"
            >vs. {{ legs[0].opponent }}</span
          >
        </div>

        <div class="grid grid-cols-3 gap-2 border-t border-zinc-200 pt-3.5">
          <div>
            <div class="text-[13px] text-zinc-600">Odds</div>
            <div class="text-[22px] font-bold">{{ bet.odds }}</div>
          </div>
          <div>
            <div class="text-[13px] text-zinc-600">Risk</div>
            <div class="text-[22px] font-bold">${{ bet.betAmount }}</div>
          </div>
          <div>
            <div class="text-[13px] text-zinc-600">{{ outcome.label }}</div>
            <div class="text-[22px] font-bold" :class="outcome.class">{{ outcome.value }}</div>
          </div>
        </div>

        <p
          v-if="bet.notes && !preview"
          class="m-0 whitespace-pre-line text-[15px] italic text-zinc-700"
        >
          “{{ bet.notes }}”
        </p>
      </div>

      <!-- Footer -->
      <div v-if="!preview" class="flex items-center gap-2 rounded-b-2xl bg-zinc-100 px-5 py-3.5">
        <slot name="footer">
          <button
            type="button"
            class="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full bg-zinc-900 px-4 pb-2 pt-2.5 text-[15px] font-semibold text-white transition hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 active:scale-95"
            @click="$emit('edit')"
          >
            <Pencil aria-hidden="true" class="-mt-0.5 h-4 w-4" :stroke-width="2.4" />
            Edit
          </button>
        </slot>
      </div>
    </div>

    <div v-if="!preview && !$slots.footer" class="flex gap-7 text-base">
      <button
        type="button"
        class="px-1 py-3 text-red-400 hover:text-red-300"
        @click="$emit('delete')"
      >
        Delete
      </button>
      <button
        type="button"
        class="px-1 py-3 text-zinc-300 hover:text-white"
        @click="$emit('close')"
      >
        Close
      </button>
    </div>
  </div>
</template>
