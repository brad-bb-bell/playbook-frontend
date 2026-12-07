<script>
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

// Shared shell for the New Bet / Edit Bet forms.
// Header and footer stay pinned; only the default slot scrolls, so the
// Upload Ticket and Save buttons are always reachable on a phone.
// With showTicket, the panel drops its card chrome and shows the ticket slot
// instead of the form, so the same dialog can flip between the two without
// closing and reopening.
export default {
  components: { Dialog, DialogContent, DialogDescription, DialogTitle },
  // Attrs (e.g. drag/drop guards) go on the dialog panel, not the root
  inheritAttrs: false,
  props: {
    open: { type: Boolean, required: true },
    title: { type: String, required: true },
    description: { type: String, default: 'Bet details form' },
    showTicket: { type: Boolean, default: false },
  },
  emits: ['update:open', 'submit'],
}
</script>

<template>
  <Dialog :open="open" @update:open="$emit('update:open', $event)">
    <DialogContent
      v-bind="$attrs"
      :class="showTicket ? 'max-w-[22rem] border-0 bg-transparent shadow-none' : ''"
    >
      <template v-if="showTicket">
        <DialogTitle class="sr-only">{{ title }}</DialogTitle>
        <DialogDescription class="sr-only">{{ description }}</DialogDescription>
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">
          <slot name="ticket" />
        </div>
      </template>
      <form v-else class="flex min-h-0 flex-1 flex-col" @submit.prevent="$emit('submit')">
        <div class="flex shrink-0 flex-col gap-y-1.5 p-6">
          <DialogTitle class="text-center">{{ title }}</DialogTitle>
          <DialogDescription class="sr-only">{{ description }}</DialogDescription>
          <slot name="header" />
        </div>
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">
          <slot />
        </div>
        <div class="flex shrink-0 items-center p-6">
          <slot name="footer" />
        </div>
      </form>
    </DialogContent>
  </Dialog>
</template>
