<script>
import { AlertCircle, Check, Loader2, Pencil, RotateCw, SkipForward } from 'lucide-vue-next'
import BetTicket from '@/components/BetTicket.vue'
import resultStyle from '@/lib/results'

// Review step for a batch of uploaded ticket screenshots. Shows a strip with
// one thumbnail per screenshot (with its status), the current screenshot for
// comparison, and the parsed bet as a ticket with Approve / Edit / Skip. Each
// approval saves one bet. App.vue owns the queue and the form; this only displays
// it and reports what was tapped.
export default {
  components: { AlertCircle, BetTicket, Check, Loader2, Pencil, RotateCw, SkipForward },
  props: {
    // [{ id, url, status: queued|parsing|ready|error|saved|skipped, error }]
    items: { type: Array, required: true },
    index: { type: Number, required: true },
    // the current ticket's bet as the form holds it, in the stored shape
    bet: { type: Object, required: true },
    betTypeLabel: { type: String, required: true },
    multiLeg: { type: Boolean, default: false },
    saving: { type: Boolean, default: false },
    error: { type: String, default: '' },
    duplicate: { type: Boolean, default: false },
  },
  emits: ['select', 'approve', 'edit', 'skip', 'retry', 'update:result', 'done', 'cancel'],
  data() {
    return { showFullScreenshot: false }
  },
  computed: {
    item() {
      return this.items[this.index]
    },
    savedCount() {
      return this.items.filter((item) => item.status === 'saved').length
    },
    skippedCount() {
      return this.items.filter((item) => item.status === 'skipped').length
    },
    isDone() {
      return this.savedCount + this.skippedCount === this.items.length
    },
    isReading() {
      return ['queued', 'parsing'].includes(this.item?.status)
    },
  },
  watch: {
    index() {
      this.showFullScreenshot = false
    },
  },
  methods: {
    resultStyle,
    thumbLabel(item, i) {
      const state = {
        queued: 'waiting to be read',
        parsing: 'being read',
        ready: 'ready to review',
        error: 'could not be read',
        saved: 'saved',
        skipped: 'skipped, tap to bring back',
      }[item.status]
      return `Ticket ${i + 1}: ${state}`
    },
  },
}
</script>

<template>
  <div class="flex flex-col gap-3 font-anek-devanagari text-white">
    <div class="flex items-baseline justify-between px-1">
      <span class="pt-1 font-bebas text-3xl leading-none">Review Tickets</span>
      <span class="text-sm text-zinc-300"
        >{{ savedCount + skippedCount }} of {{ items.length }} done</span
      >
    </div>

    <!-- One thumbnail per screenshot; saved ones are locked, skipped ones come back on tap -->
    <div class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 pt-0.5">
      <button
        v-for="(thumb, i) in items"
        :key="thumb.id"
        type="button"
        class="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-zinc-800 ring-2 transition focus-visible:outline-none focus-visible:ring-sky-400"
        :class="[
          i === index && !isDone ? 'ring-white' : 'ring-transparent',
          thumb.status === 'saved' || thumb.status === 'skipped' ? 'opacity-50' : '',
        ]"
        :disabled="thumb.status === 'saved'"
        :aria-label="thumbLabel(thumb, i)"
        :aria-current="i === index ? 'true' : undefined"
        @click="$emit('select', i)"
      >
        <img :src="thumb.url" alt="" class="h-full w-full object-cover object-top" />
        <span
          class="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full text-white"
          :class="{
            'bg-zinc-600': ['queued', 'parsing', 'ready'].includes(thumb.status),
            'bg-red-600': thumb.status === 'error',
            'bg-green-600': thumb.status === 'saved',
            'bg-zinc-500': thumb.status === 'skipped',
          }"
          aria-hidden="true"
        >
          <Loader2
            v-if="thumb.status === 'queued' || thumb.status === 'parsing'"
            class="h-3 w-3 animate-spin"
          />
          <AlertCircle v-else-if="thumb.status === 'error'" class="h-3 w-3" :stroke-width="3" />
          <Check v-else-if="thumb.status === 'saved'" class="h-3 w-3" :stroke-width="3" />
          <SkipForward
            v-else-if="thumb.status === 'skipped'"
            class="h-2.5 w-2.5"
            :stroke-width="3"
          />
          <span v-else class="h-1.5 w-1.5 rounded-full bg-white" />
        </span>
      </button>
    </div>

    <!-- Everything reviewed -->
    <div v-if="isDone" class="flex flex-col text-zinc-900">
      <div class="flex flex-col gap-1 rounded-t-2xl bg-green-700 px-5 pb-4 pt-3.5 text-white">
        <span class="text-sm font-semibold tracking-wider">ALL DONE</span>
        <span class="pt-1 font-bebas text-3xl leading-none"
          >{{ savedCount }} {{ savedCount === 1 ? 'Bet' : 'Bets' }} Saved</span
        >
      </div>
      <div class="flex flex-col items-center gap-4 rounded-b-2xl bg-white px-5 py-5 text-center">
        <p class="m-0 text-[15px] text-zinc-600">
          <template v-if="skippedCount"
            >{{ skippedCount }} skipped. Tap a skipped ticket above to review it again.</template
          >
          <template v-else>Every ticket was saved.</template>
        </p>
        <button
          type="button"
          class="inline-flex min-h-11 items-center rounded-full bg-zinc-900 px-6 pb-2 pt-2.5 text-[15px] font-semibold text-white transition hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 active:scale-95"
          @click="$emit('done')"
        >
          Done
        </button>
      </div>
    </div>

    <template v-else-if="item">
      <!-- The screenshot, to check the parsed ticket against; tap to see all of it -->
      <button
        type="button"
        class="overflow-hidden rounded-lg bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        :aria-label="showFullScreenshot ? 'Shrink screenshot' : 'Show full screenshot'"
        :aria-expanded="showFullScreenshot"
        @click="showFullScreenshot = !showFullScreenshot"
      >
        <img
          :src="item.url"
          :alt="`Screenshot of ticket ${index + 1}`"
          class="mx-auto w-full object-contain"
          :class="showFullScreenshot ? '' : 'max-h-32 object-top'"
        />
      </button>

      <p
        v-if="duplicate && item.status === 'ready'"
        class="m-0 rounded-lg bg-amber-500/15 px-3 py-2 text-center text-sm text-amber-300"
      >
        Looks like a bet you've already saved.
      </p>
      <p
        v-if="error"
        class="m-0 rounded-lg bg-red-500/15 px-3 py-2 text-center text-sm text-red-300"
      >
        {{ error }}
      </p>

      <!-- Still being read -->
      <div v-if="isReading" class="flex flex-col text-zinc-900" aria-live="polite">
        <div class="flex flex-col gap-1 rounded-t-2xl bg-zinc-700 px-5 pb-4 pt-3.5 text-white">
          <span class="text-sm font-semibold tracking-wider">TICKET {{ index + 1 }}</span>
          <span class="pt-1 font-bebas text-3xl leading-none">Reading Ticket…</span>
        </div>
        <div class="flex min-h-[160px] items-center justify-center rounded-b-2xl bg-white">
          <Loader2 class="h-8 w-8 animate-spin text-zinc-400" aria-hidden="true" />
        </div>
      </div>

      <!-- Couldn't be read -->
      <div v-else-if="item.status === 'error'" class="flex flex-col text-zinc-900">
        <div class="flex flex-col gap-1 rounded-t-2xl bg-red-700 px-5 pb-4 pt-3.5 text-white">
          <span class="text-sm font-semibold tracking-wider">TICKET {{ index + 1 }}</span>
          <span class="pt-1 font-bebas text-3xl leading-none">Couldn't Read It</span>
        </div>
        <div class="flex flex-col gap-4 bg-white px-5 pb-5 pt-4">
          <p class="m-0 text-[15px] text-zinc-700">{{ item.error }}</p>
        </div>
        <div class="flex items-center gap-2 rounded-b-2xl bg-zinc-100 px-5 py-3.5">
          <button
            type="button"
            class="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 pb-2 pt-2.5 text-[15px] font-semibold text-zinc-800 transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            @click="$emit('retry')"
          >
            <RotateCw aria-hidden="true" class="-mt-0.5 h-4 w-4" :stroke-width="2.4" />
            Retry
          </button>
          <button
            type="button"
            class="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full bg-zinc-900 px-4 pb-2 pt-2.5 text-[15px] font-semibold text-white transition hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 active:scale-95"
            @click="$emit('edit')"
          >
            <Pencil aria-hidden="true" class="-mt-0.5 h-4 w-4" :stroke-width="2.4" />
            Enter Manually
          </button>
        </div>
      </div>

      <!-- Parsed: the bet as it will be saved -->
      <BetTicket
        v-else
        :bet="bet"
        :bet-type-label="betTypeLabel"
        :multi-leg="multiLeg"
        :saving="saving"
        @update:result="$emit('update:result', $event)"
      >
        <template #footer>
          <button
            type="button"
            class="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 pb-2 pt-2.5 text-[15px] font-semibold text-zinc-800 transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            :disabled="saving"
            @click="$emit('edit')"
          >
            <Pencil aria-hidden="true" class="-mt-0.5 h-4 w-4" :stroke-width="2.4" />
            Edit
          </button>
          <button
            type="button"
            class="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 pb-2 pt-2.5 text-[15px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 active:scale-95 disabled:opacity-60"
            :class="resultStyle(bet.result).button"
            :disabled="saving"
            @click="$emit('approve')"
          >
            <Check aria-hidden="true" class="-mt-0.5 h-4 w-4" :stroke-width="3" />
            {{ saving ? 'Saving…' : 'Approve' }}
          </button>
        </template>
      </BetTicket>

      <div class="flex justify-center gap-7 text-base">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-1 py-3 text-zinc-300 hover:text-white disabled:opacity-60"
          :disabled="saving"
          @click="$emit('skip')"
        >
          Skip
        </button>
        <button
          type="button"
          class="px-1 py-3 text-zinc-400 hover:text-white"
          @click="$emit('cancel')"
        >
          Close
        </button>
      </div>
    </template>
  </div>
</template>
