<script setup>
import { ref, watch, onMounted, nextTick } from 'vue';
import { BUILDINGS, PLAN_WIDTH, PLAN_HEIGHT } from '../campus';

const props = defineProps({
  selected: { type: String, default: null },
  compact: { type: Boolean, default: false }
});

const emit = defineEmits(['select']);

const scrollBox = ref(null);

/**
 * Scrollt den Plan zum ausgewählten Haus.
 */
async function scrollToSelected() {
  await nextTick();
  const box = scrollBox.value;
  const b = BUILDINGS.find(x => x.id === props.selected);
  if (!box || !b) return;
  const x = (b.label[0] / PLAN_WIDTH) * box.scrollWidth;
  box.scrollTo({ left: x - box.clientWidth / 2, behavior: 'smooth' });
}

watch(() => props.selected, scrollToSelected);
onMounted(scrollToSelected);
</script>

<template>
  <div ref="scrollBox" class="campus-scroll">
    <div class="plan" :class="{ compact }">
      <img src="/campus-plan.jpg" alt="Lageplan Campus Lichtenberg" :width="PLAN_WIDTH" :height="PLAN_HEIGHT">
      <svg :viewBox="`0 0 ${PLAN_WIDTH} ${PLAN_HEIGHT}`">
        <g
          v-for="b in BUILDINGS"
          :key="b.id"
          class="building"
          :class="{ selected: selected === b.id }"
          :transform="`translate(${b.label[0]} ${b.label[1]})`"
          role="button"
          tabindex="0"
          :aria-label="`Haus ${b.id}`"
          :aria-pressed="selected === b.id"
          @click="emit('select', b.id)"
          @keydown.enter.prevent="emit('select', b.id)"
          @keydown.space.prevent="emit('select', b.id)"
        >
          <circle v-if="selected === b.id" class="halo" r="60" />
          <circle class="tag" r="52" />
          <text y="15">{{ b.id }}</text>
        </g>
      </svg>
    </div>
  </div>
</template>
