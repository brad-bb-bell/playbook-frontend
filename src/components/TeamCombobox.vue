<script setup>
// Typeahead for NFL team fields. Replaces the native <datalist>, which Chrome
// on Android never shows as a tap-to-open list. Free text still flows through
// (XXX / BYE placeholders, "chiefs" style aliases) — the parent normalizes on
// submit, so this is a suggestion list, not a constraint.
import { ref, watch } from 'vue'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from 'radix-vue'
import { ChevronDown } from 'lucide-vue-next'
import { NFL_TEAMS, NFL_TEAM_ABBRS } from '@/lib/teams'
import { cn } from '@/lib/utils'

const props = defineProps({
  modelValue: { type: String, default: '' },
  id: { type: String, required: false },
  required: { type: Boolean, default: false },
  class: { type: null, required: false },
})
const emit = defineEmits(['update:modelValue'])

const open = ref(false)
// The typed text is the value; picking an item just fills it with the abbr.
const term = ref(props.modelValue ?? '')

watch(term, (value) => {
  if (value !== props.modelValue) emit('update:modelValue', value)
})
watch(
  () => props.modelValue,
  (value) => {
    if ((value ?? '') !== term.value) term.value = value ?? ''
  }
)

// Match on abbreviation or full name so "chie" finds KC
const filterTeams = (abbrs, search) => {
  const needle = (search || '').trim().toLowerCase()
  if (!needle) return abbrs
  return abbrs.filter(
    (abbr) => abbr.toLowerCase().includes(needle) || NFL_TEAMS[abbr].toLowerCase().includes(needle)
  )
}

// Radix does not preventDefault on Enter, so choosing a highlighted team
// would also submit the surrounding form. Runs in the capture phase because
// Radix's own handler closes the list before bubbling listeners fire.
const onEnter = (event) => {
  if (open.value) event.preventDefault()
}
</script>

<template>
  <ComboboxRoot
    v-model:open="open"
    v-model:search-term="term"
    :model-value="modelValue"
    :reset-search-term-on-blur="false"
    :display-value="(value) => value"
    :filter-function="filterTeams"
    :class="cn('relative', props.class)"
    @update:model-value="(value) => emit('update:modelValue', value)"
  >
    <ComboboxAnchor
      class="flex h-10 w-full items-center rounded-md border border-input bg-background pl-3 pr-1 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
    >
      <ComboboxInput
        :id="id"
        :required="required"
        autocomplete="off"
        spellcheck="false"
        class="h-full min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-muted-foreground"
        @click="open = true"
        @keydown.enter.capture="onEnter"
      />
      <ComboboxTrigger
        type="button"
        tabindex="-1"
        aria-label="Show teams"
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground"
      >
        <ChevronDown class="h-4 w-4" />
      </ComboboxTrigger>
    </ComboboxAnchor>

    <ComboboxPortal>
      <ComboboxContent
        position="popper"
        :side-offset="4"
        class="z-[60] w-[--radix-combobox-trigger-width] min-w-48 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
      >
        <ComboboxViewport
          class="max-h-[min(15rem,var(--radix-combobox-content-available-height))] overflow-y-auto p-1"
        >
          <ComboboxEmpty class="px-2 py-2 text-sm text-muted-foreground">
            No matching team
          </ComboboxEmpty>
          <ComboboxItem
            v-for="abbr in NFL_TEAM_ABBRS"
            :key="abbr"
            :value="abbr"
            class="flex cursor-default select-none items-baseline gap-2 rounded-sm px-2 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
          >
            <span class="w-10 shrink-0 font-semibold">{{ abbr }}</span>
            <span class="truncate text-muted-foreground">{{ NFL_TEAMS[abbr] }}</span>
          </ComboboxItem>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
