<script setup>
import { computed, useAttrs } from "vue";
import { DialogContent, DialogPortal, useForwardPropsEmits } from "radix-vue";
import { cn } from "@/lib/utils";
import DialogOverlay from "./DialogOverlay.vue";

const props = defineProps({
  forceMount: { type: Boolean, required: false },
  trapFocus: { type: Boolean, required: false },
  disableOutsidePointerEvents: { type: Boolean, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  class: { type: null, required: false },
});
const emits = defineEmits([
  "escapeKeyDown",
  "pointerDownOutside",
  "focusOutside",
  "interactOutside",
  "openAutoFocus",
  "closeAutoFocus",
]);

const delegatedProps = computed(() => {
  const { class: _, ...delegated } = props;

  return delegated;
});

// Root is a Portal (fragment), so attrs must be placed on the panel by hand
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <DialogPortal>
    <DialogOverlay />
    <!--
      Flex-centering wrapper instead of translate(-50%) so the card's height is
      bounded by the (dynamic) viewport and the zoom animation has no transform
      to fight. pointer-events-none lets clicks in the gutter reach the overlay.
      Bottom padding respects the iPhone home indicator (needs viewport-fit=cover).
    -->
    <div
      class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4"
    >
      <DialogContent
        v-bind="{ ...forwarded, ...attrs }"
        :class="
          cn(
            'pointer-events-auto flex max-h-full w-full max-w-96 flex-col rounded-lg border bg-card text-card-foreground shadow-sm focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
            props.class,
          )
        "
      >
        <slot />
      </DialogContent>
    </div>
  </DialogPortal>
</template>
